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

    public function test_spk_saw_evaluates_matrix_normalization_and_ranks_mbah_karsinah_first(): void
    {
        $res = $this->getJson('/api/v1/spk/evaluate');

        $res->assertOk()
            ->assertJsonPath('status', 'ok')
            ->assertJsonPath('data.ranked.0.id', 'MST-001')
            ->assertJsonPath('data.ranked.0.rank', 1);

        $top = $res->json('data.ranked.0');
        // Mbah Karsinah has min C1 (350k), min C3 (1), max C4 (5), max C5 (5) => r1=1, r3=1, r4=1, r5=1
        $this->assertEquals(1.0, $top['r']['r1']);
        $this->assertEquals(1.0, $top['r']['r3']);
        $this->assertEquals(1.0, $top['r']['r4']);
        $this->assertEquals(1.0, $top['r']['r5']);
        $this->assertGreaterThan(0.9, $top['preferenceV']);
    }

    public function test_spk_saw_supports_weight_override_and_adding_mustahik(): void
    {
        $override = $this->getJson('/api/v1/spk/evaluate?c1=10&c2=60&c3=10&c4=10&c5=10');
        $override->assertOk()
            ->assertJsonPath('data.normalized_weights.c2', 0.6);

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

        // Unauthenticated public request must be rejected (401)
        $this->postJson('/api/v1/mustahiks', $payload)->assertUnauthorized();

        // Login as Admin Zakat
        $token = $this->postJson('/api/v1/auth/login', [
            'email' => 'admin@lazismupemalang.org',
            'password' => 'lazismu2026',
        ])->assertOk()->json('data.token');

        $created = $this->withToken($token)->postJson('/api/v1/mustahiks', $payload);

        $created->assertCreated()
            ->assertJsonPath('data.spk.ranked.0.name', 'Ibu Wagirah')
            ->assertJsonPath('data.spk.ranked.0.preferenceV', 1);
    }
}
