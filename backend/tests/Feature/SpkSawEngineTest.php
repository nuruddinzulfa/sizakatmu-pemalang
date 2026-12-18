<?php

namespace Tests\Feature;

use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SpkSawEngineTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DatabaseSeeder::class);
    }

    private function loginAsAdmin(): string
    {
        return $this->postJson('/api/v1/auth/login', [
            'email' => 'admin@lazismupemalang.org',
            'password' => 'lazismu2026',
            'scope' => 'admin_amil',
        ])->assertOk()->json('data.token');
    }

    public function test_spk_saw_is_protected_from_public_and_ranks_mbah_karsinah_first(): void
    {
        // Privacy check: Mustahik rankings cannot be accessed publicly without Admin/Amil login
        $this->getJson('/api/v1/spk/evaluate')->assertUnauthorized();

        // Muzakki role is also blocked from viewing Mustahik SAW rankings
        $muzakkiToken = $this->postJson('/api/v1/auth/login', [
            'email' => 'muzakki@lazismupemalang.org',
            'password' => 'lazismu2026',
        ])->assertOk()->json('data.token');
        $this->withToken($muzakkiToken)->getJson('/api/v1/spk/evaluate')->assertUnauthorized();

        $token = $this->loginAsAdmin();
        $res = $this->withToken($token)->getJson('/api/v1/spk/evaluate');

        $res->assertOk()
            ->assertJsonPath('status', 'ok')
            ->assertJsonPath('data.ranked.0.id', 'MST-001')
            ->assertJsonPath('data.ranked.0.rank', 1);

        $top = $res->json('data.ranked.0');
        $this->assertEquals(1.0, $top['r']['r1']);
        $this->assertEquals(1.0, $top['r']['r3']);
        $this->assertEquals(1.0, $top['r']['r4']);
        $this->assertEquals(1.0, $top['r']['r5']);
        $this->assertGreaterThan(0.9, $top['preferenceV']);
    }

    public function test_admin_can_crud_mustahik_and_override_weights(): void
    {
        $payload = [
            'full_name' => 'Ibu Wagirah',
            'district_slug' => 'belik',
            'ashnaf_category' => 'Fakir',
            'recommended_grant' => 1500000,
            'c1_income' => 300000,
            'c2_dependents' => 6,
            'c3_house' => 1,
            'c4_vulnerable' => 5,
            'c5_urgency' => 5,
        ];

        // Unauthenticated public POST must be rejected before Admin logs in
        $this->postJson('/api/v1/mustahiks', $payload)->assertUnauthorized();

        $token = $this->loginAsAdmin();

        $override = $this->withToken($token)->getJson('/api/v1/spk/evaluate?c1=10&c2=60&c3=10&c4=10&c5=10');
        $override->assertOk()
            ->assertJsonPath('data.normalized_weights.c2', 0.6);

        $created = $this->withToken($token)->postJson('/api/v1/mustahiks', $payload);
        $created->assertCreated()
            ->assertJsonPath('data.spk.ranked.0.name', 'Ibu Wagirah')
            ->assertJsonPath('data.spk.ranked.0.preferenceV', 1);

        $code = $created->json('data.mustahik.code');

        // Edit Mustahik
        $this->withToken($token)->putJson("/api/v1/mustahiks/{$code}", [
            ...$payload,
            'full_name' => 'Ibu Wagirah (Revisi)',
            'recommended_grant' => 1750000,
        ])->assertOk()
            ->assertJsonPath('data.mustahik.full_name', 'Ibu Wagirah (Revisi)');

        // Delete Mustahik
        $this->withToken($token)->deleteJson("/api/v1/mustahiks/{$code}")
            ->assertOk();
    }

    public function test_pemalang_umk_tiering_supports_zero_income_and_flags_above_umk_non_blocking(): void
    {
        $token = $this->loginAsAdmin();

        $eval = $this->withToken($token)->getJson('/api/v1/spk/evaluate')->assertOk();
        $eval->assertJsonPath('data.benchmark.umkAmount', 2433254)
            ->assertJsonPath('data.benchmark.povertyLinePerCapita', 530254);

        // Mustahik with Rp 0 income must be accepted without division-by-zero and receive c1Tier = 1
        $zeroRes = $this->withToken($token)->postJson('/api/v1/mustahiks', [
            'full_name' => 'Mbah Sastro (Tanpa Penghasilan)',
            'district_slug' => 'belik',
            'ashnaf_category' => 'Fakir',
            'recommended_grant' => 1500000,
            'c1_income' => 0,
            'c2_dependents' => 2,
            'c3_house' => 1,
            'c4_vulnerable' => 5,
            'c5_urgency' => 5,
        ])->assertCreated();

        $zeroRow = collect($zeroRes->json('data.spk.ranked'))
            ->firstWhere('id', $zeroRes->json('data.mustahik.code'));
        $this->assertEquals(1, $zeroRow['c1Tier']);
        $this->assertEquals(0.0, $zeroRow['umkRatioPct']);
        $this->assertEquals(1.0, $zeroRow['r']['r1']);
        $this->assertEquals('priority', $zeroRow['eligibilityLevel']);

        // Fakir with income above Pemalang UMK (Rp 3.000.000) is NOT blocked, gets c1Tier = 5 + warning flag
        $warnRes = $this->withToken($token)->postJson('/api/v1/mustahiks', [
            'full_name' => 'Calon Uji Di Atas UMK',
            'district_slug' => 'pemalang',
            'ashnaf_category' => 'Fakir',
            'recommended_grant' => 1000000,
            'c1_income' => 3000000,
            'c2_dependents' => 2,
            'c3_house' => 4,
            'c4_vulnerable' => 1,
            'c5_urgency' => 2,
        ])->assertCreated();

        $warnRow = collect($warnRes->json('data.spk.ranked'))
            ->firstWhere('id', $warnRes->json('data.mustahik.code'));
        $this->assertEquals(5, $warnRow['c1Tier']);
        $this->assertEquals('warning', $warnRow['eligibilityLevel']);
        $this->assertEquals('Di Atas UMK · Perlu Verifikasi', $warnRow['eligibilityStatus']);

        // Gharimin above UMK receives 8-Ashnaf syariah exception info badge instead of warning
        $ghariminRes = $this->withToken($token)->postJson('/api/v1/mustahiks', [
            'full_name' => 'Calon Gharimin Terlilit Utang',
            'district_slug' => 'comal',
            'ashnaf_category' => 'Gharimin',
            'recommended_grant' => 2000000,
            'c1_income' => 3000000,
            'c2_dependents' => 4,
            'c3_house' => 3,
            'c4_vulnerable' => 2,
            'c5_urgency' => 5,
        ])->assertCreated();

        $ghariminRow = collect($ghariminRes->json('data.spk.ranked'))
            ->firstWhere('id', $ghariminRes->json('data.mustahik.code'));
        $this->assertEquals(5, $ghariminRow['c1Tier']);
        $this->assertEquals('info', $ghariminRow['eligibilityLevel']);
        $this->assertEquals('Pengecualian 8 Ashnaf', $ghariminRow['eligibilityStatus']);
    }
}
