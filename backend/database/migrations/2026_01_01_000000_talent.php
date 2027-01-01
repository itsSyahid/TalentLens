<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $t) {
            $t->boolean('demo')->default(false);
            $t->boolean('blocked')->default(false);
            $t->text('profile')->nullable();
        });
        Schema::create('spaces', function (Blueprint $t) {
            $t->id();
            $t->foreignId('owner')->constrained('users')->cascadeOnDelete();
            $t->string('name');
            $t->string('kind');
            $t->text('meta');
            $t->boolean('demo')->default(false);
        });
        Schema::create('members', function (Blueprint $t) {
            $t->id();
            $t->foreignId('space_id')->constrained()->cascadeOnDelete();
            $t->string('email')->index();
            $t->string('role');
            $t->unique(['space_id', 'email']);
        });
        Schema::create('campaigns', function (Blueprint $t) {
            $t->id();
            $t->foreignId('space_id')->constrained()->cascadeOnDelete();
            $t->uuid('slug')->unique();
            $t->string('title');
            $t->string('status')->index();
            $t->json('spec');
        });
        Schema::create('entries', function (Blueprint $t) {
            $t->id();
            $t->foreignId('campaign_id')->constrained()->cascadeOnDelete();
            $t->foreignId('user_id')->constrained()->cascadeOnDelete();
            $t->string('stage');
            $t->longText('payload');
            $t->timestamp('consent')->nullable();
            $t->timestamps();
            $t->unique(['campaign_id', 'user_id']);
        });
        Schema::create('events', function (Blueprint $t) {
            $t->id();
            $t->foreignId('entry_id')->constrained('entries')->cascadeOnDelete();
            $t->string('actor');
            $t->string('kind');
            $t->text('body');
            $t->timestamp('at');
        });
        Schema::create('interviews', function (Blueprint $t) {
            $t->id();
            $t->foreignId('entry_id')->unique()->constrained('entries')->cascadeOnDelete();
            $t->dateTime('starts');
            $t->text('details');
        });
        Schema::create('announcements', function (Blueprint $t) {
            $t->id();
            $t->foreignId('space_id')->constrained()->cascadeOnDelete();
            $t->text('message');
        });
        Schema::create('tickets', function (Blueprint $t) {
            $t->id();
            $t->foreignId('user_id')->constrained()->cascadeOnDelete();
            $t->text('message');
            $t->boolean('resolved')->default(false);
        });
    }

    public function down(): void
    {
        foreach (['tickets', 'announcements', 'interviews', 'events', 'entries', 'campaigns', 'members', 'spaces'] as $n) {
            Schema::dropIfExists($n);
        }Schema::table('users', fn ($t) => $t->dropColumn(['demo', 'blocked', 'profile']));
    }
};
