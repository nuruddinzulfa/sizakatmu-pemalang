<?php

namespace Tests\Feature;

use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class DistributionComplianceTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DatabaseSeeder::class);
    }

    public function test_amil_confirmation_and_revert_sync_transparency_metrics_live(): void
    {
        $before = $this->getJson('/api/v1/transparency/summary')->json('data.acr');

        $payload = [
            'mustahik_code' => 'MST-001',
            'field_note' => 'Diserahkan langsung di Desa Belik oleh Amil Lazismu Pemalang.',
        ];

        // Public visitors cannot confirm disbursements without Amil/Admin login
        $this->postJson('/api/v1/distributions/confirm', $payload)->assertUnauthorized();

        $token = $this->postJson('/api/v1/auth/login', [
            'email' => 'amil@lazismupemalang.org',
            'password' => 'lazismu2026',
            'scope' => 'admin_amil',
        ])->assertOk()->json('data.token');

        $confirm = $this->withToken($token)->postJson('/api/v1/distributions/confirm', $payload);

        $confirm->assertCreated()
            ->assertJsonPath('data.mustahik.status', 'Tersalurkan')
            ->assertJsonPath('data.updated_transaction_serial', 'BSZ-PML-2026-00143');

        $distributionId = $confirm->json('data.distribution.id');

        $after = $this->getJson('/api/v1/transparency/summary')->json('data.acr');
        $this->assertEquals($before['totalDisbursed'] + 1500000, $after['totalDisbursed']);
        $this->assertEquals($before['totalDistributedMustahik'] + 1, $after['totalDistributedMustahik']);

        // Verify the previously collected BSZ transaction is now tracked as Tersalurkan
        $this->getJson('/api/v1/bsz/verify/BSZ-PML-2026-00143')
            ->assertOk()
            ->assertJsonPath('data.status', 'Tersalurkan');

        // Revert disbursement -> metrics must drop cleanly back to original values
        $this->withToken($token)->deleteJson("/api/v1/distributions/{$distributionId}")
            ->assertOk();

        $reverted = $this->getJson('/api/v1/transparency/summary')->json('data.acr');
        $this->assertEquals($before['totalDisbursed'], $reverted['totalDisbursed']);
        $this->assertEquals($before['totalDistributedMustahik'], $reverted['totalDistributedMustahik']);
    }
}
