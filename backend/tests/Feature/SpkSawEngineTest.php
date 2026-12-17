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
}
