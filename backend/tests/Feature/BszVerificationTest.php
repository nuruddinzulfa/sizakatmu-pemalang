<?php

namespace Tests\Feature;

use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class BszVerificationTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DatabaseSeeder::class);
    }

    public function test_checkout_issues_bsz_and_generates_official_pdf(): void
    {
        $checkout = $this->postJson('/api/v1/zakat/checkout', [
            'muzakki_name' => 'Ahmad Rifai',
            'district_slug' => 'comal',
            'zakat_type' => 'profesi',
            'amount' => 500000,
            'simulate_paid' => true,
        ]);

        $checkout->assertCreated()
            ->assertJsonPath('data.bsz.muzakkiName', 'Ahmad Rifai')
            ->assertJsonPath('data.bsz.district', 'Comal');

        $serial = $checkout->json('data.bsz.serial');
        $this->assertStringStartsWith('BSZ-PML-', $serial);

        $this->getJson('/api/v1/bsz/verify/' . $serial)
            ->assertOk()
            ->assertJsonPath('valid', true)
            ->assertJsonPath('data.serial', $serial);

        $this->getJson('/api/v1/bsz/verify/BSZ-INVALID-999')
            ->assertNotFound()
            ->assertJsonPath('valid', false);

        $pdf = $this->get('/api/v1/bsz/' . $serial . '/pdf');
        $pdf->assertOk();
        $this->assertStringContainsString('application/pdf', (string) $pdf->headers->get('content-type'));
    }
}
