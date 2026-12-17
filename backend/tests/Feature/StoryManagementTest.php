<?php

namespace Tests\Feature;

use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class StoryManagementTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DatabaseSeeder::class);
    }

    public function test_public_can_read_stories_and_admin_can_crud_stories(): void
    {
        $list = $this->getJson('/api/v1/stories')->assertOk();
        $this->assertCount(4, $list->json('data'));

        $payload = [
            'ashnaf' => 'Fakir & Miskin',
            'region' => 'Belik · Pulosari',
            'amount_label' => 'Rp 12,5 Jt',
            'title' => 'Distribusi Sembako Musim Hujan Lereng Slamet.',
            'description' => 'Bantuan paket kebutuhan pokok untuk warga terdampak cuaca ekstrem di selatan Pemalang.',
            'field_note' => 'Diserahkan langsung bersama relawan Lazismu Pemalang.',
            'beneficiaries_count' => '45 Keluarga',
            'target_sub_region' => 'Selatan',
            'image_url' => '/assets/images/lazismu-kado-ramadhan.jpg',
        ];

        $this->postJson('/api/v1/stories', $payload)->assertUnauthorized();

        $token = $this->postJson('/api/v1/auth/login', [
            'email' => 'admin@lazismupemalang.org',
            'password' => 'lazismu2026',
            'scope' => 'admin_amil',
        ])->assertOk()->json('data.token');

        $created = $this->withToken($token)->postJson('/api/v1/stories', $payload)
            ->assertCreated()
            ->assertJsonPath('data.title', $payload['title']);

        $id = $created->json('data.id');

        $this->withToken($token)->putJson("/api/v1/stories/{$id}", [
            'title' => 'Distribusi Sembako Lereng Slamet (Revisi).',
        ])->assertOk()
            ->assertJsonPath('data.title', 'Distribusi Sembako Lereng Slamet (Revisi).');

        $this->withToken($token)->deleteJson("/api/v1/stories/{$id}")->assertOk();
        $this->assertCount(4, $this->getJson('/api/v1/stories')->json('data'));
    }

    public function test_muzakki_portal_returns_only_own_transactions(): void
    {
        $this->getJson('/api/v1/muzakki/transactions')->assertUnauthorized();

        $token = $this->postJson('/api/v1/auth/login', [
            'email' => 'muzakki@lazismupemalang.org',
            'password' => 'lazismu2026',
        ])->assertOk()->json('data.token');

        $res = $this->withToken($token)->getJson('/api/v1/muzakki/transactions')->assertOk();
        // Demo muzakki owns exactly 2 seeded transactions (BSZ-00142 & BSZ-00144), not all 8!
        $this->assertCount(2, $res->json('data'));
    }
}
