<?php

namespace Tests\Feature;

use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AmilAuditTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DatabaseSeeder::class);
    }

    public function test_distribution_stamps_authenticated_amil_and_blocks_cross_amil_tampering(): void
    {
        $amilTimur = User::where('email', 'amil.timur@lazismupemalang.org')->firstOrFail();
        $amilSelatan = User::where('email', 'amil.selatan@lazismupemalang.org')->firstOrFail();

        $timurToken = $this->postJson('/api/v1/auth/login', [
            'email' => $amilTimur->email,
            'password' => 'lazismu2026',
            'scope' => 'admin_amil',
        ])->assertOk()->json('data.token');

        // Even if payload tries to spoof another amil_id, backend binds the authenticated token user.
        $confirm = $this->withToken($timurToken)->postJson('/api/v1/distributions/confirm', [
            'mustahik_code' => 'MST-005',
            'field_note' => 'Diserahkan langsung di Kecamatan Comal.',
            'amil_id' => $amilSelatan->id,
        ])->assertCreated();

        $distributionId = $confirm->json('data.distribution.id');
        $this->assertEquals($amilTimur->id, $confirm->json('data.distribution.amil_id'));

        $list = $this->withToken($timurToken)->getJson('/api/v1/distributions')->assertOk()->json('data');
        $recorded = collect($list)->firstWhere('id', $distributionId);
        $this->assertEquals($amilTimur->name, $recorded['amilName']);
        $this->assertEquals($amilTimur->email, $recorded['amilEmail']);

        // Another amil cannot revert/tamper with Amil Timur's verified distribution.
        $selatanToken = $this->postJson('/api/v1/auth/login', [
            'email' => $amilSelatan->email,
            'password' => 'lazismu2026',
            'scope' => 'admin_amil',
        ])->assertOk()->json('data.token');

        $this->withToken($selatanToken)
            ->deleteJson("/api/v1/distributions/{$distributionId}")
            ->assertForbidden();

        // Admin Utama can still audit and revert cross-amil mistakes.
        $adminToken = $this->postJson('/api/v1/auth/login', [
            'email' => 'admin@lazismupemalang.org',
            'password' => 'lazismu2026',
            'scope' => 'admin_amil',
        ])->assertOk()->json('data.token');

        $this->withToken($adminToken)
            ->deleteJson("/api/v1/distributions/{$distributionId}")
            ->assertOk();
    }

    public function test_only_admin_can_manage_individual_amil_accounts_and_preserve_audit_trail(): void
    {
        $amilToken = $this->postJson('/api/v1/auth/login', [
            'email' => 'amil@lazismupemalang.org',
            'password' => 'lazismu2026',
            'scope' => 'admin_amil',
        ])->assertOk()->json('data.token');

        // Field amils cannot list or create other amil accounts.
        $this->withToken($amilToken)->getJson('/api/v1/amils')->assertForbidden();
        $this->withToken($amilToken)->postJson('/api/v1/amils', [
            'name' => 'Amil Ilegal',
            'email' => 'ilegal@lazismupemalang.org',
            'password' => 'secret123',
        ])->assertForbidden();

        $adminToken = $this->postJson('/api/v1/auth/login', [
            'email' => 'admin@lazismupemalang.org',
            'password' => 'lazismu2026',
            'scope' => 'admin_amil',
        ])->assertOk()->json('data.token');

        // Admin creates a new individual Amil account and that account can immediately log in.
        $created = $this->withToken($adminToken)->postJson('/api/v1/amils', [
            'name' => 'Rizki Maulana (Amil Kec. Belik)',
            'email' => 'rizki.belik@lazismupemalang.org',
            'password' => 'belik2026',
        ])->assertCreated()->json('data');

        $this->postJson('/api/v1/auth/login', [
            'email' => 'rizki.belik@lazismupemalang.org',
            'password' => 'belik2026',
            'scope' => 'admin_amil',
        ])->assertOk()->assertJsonPath('data.user.name', 'Rizki Maulana (Amil Kec. Belik)');

        // Deleting a fresh amil with 0 distributions succeeds.
        $this->withToken($adminToken)->deleteJson("/api/v1/amils/{$created['id']}")->assertOk();

        // Deleting an amil who already has verified distributions is blocked to keep audit history intact.
        $existingAmil = User::where('email', 'amil.timur@lazismupemalang.org')->firstOrFail();
        $this->withToken($adminToken)->deleteJson("/api/v1/amils/{$existingAmil->id}")->assertStatus(422);
    }

    public function test_only_admin_can_update_spk_saw_criteria_weights(): void
    {
        $weightsPayload = ['c1' => 35, 'c2' => 20, 'c3' => 15, 'c4' => 15, 'c5' => 15];

        $amilToken = $this->postJson('/api/v1/auth/login', [
            'email' => 'amil.timur@lazismupemalang.org',
            'password' => 'lazismu2026',
            'scope' => 'admin_amil',
        ])->assertOk()->json('data.token');

        $this->withToken($amilToken)->putJson('/api/v1/spk/criteria', $weightsPayload)->assertForbidden();

        $adminToken = $this->postJson('/api/v1/auth/login', [
            'email' => 'admin@lazismupemalang.org',
            'password' => 'lazismu2026',
            'scope' => 'admin_amil',
        ])->assertOk()->json('data.token');

        $this->withToken($adminToken)->putJson('/api/v1/spk/criteria', $weightsPayload)->assertOk();
    }
}
