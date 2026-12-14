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

    public function test_amil_confirmation_updates_mustahik_district_acr_and_muzakki_tracking(): void
    {
        $before = $this->getJson('/api/v1/transparency/summary')->json('data.acr');

        $confirm = $this->postJson('/api/v1/distributions/confirm', [
            'mustahik_code' => 'MST-001',
            'field_note' => 'Diserahkan langsung di Desa Belik oleh Amil Lazismu Pemalang.',
        ]);

        $confirm->assertCreated()
            ->assertJsonPath('data.mustahik.status', 'Tersalurkan')
            ->assertJsonPath('data.updated_transaction_serial', 'BSZ-PML-2026-00143');

        $after = $this->getJson('/api/v1/transparency/summary')->json('data.acr');
        $this->assertEquals($before['totalDisbursed'] + 1500000, $after['totalDisbursed']);
        $this->assertEquals($before['totalMustahik'] + 1, $after['totalMustahik']);

        // Verify the previously collected BSZ transaction is now tracked as Tersalurkan
        $verify = $this->getJson('/api/v1/bsz/verify/BSZ-PML-2026-00143');
        $verify->assertOk()
            ->assertJsonPath('data.status', 'Tersalurkan');
    }
}
