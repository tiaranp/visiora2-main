<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('experts', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('role');
            $table->text('description');
            $table->json('tags');
            $table->json('categories');
            $table->unsignedSmallInteger('experience_years');
            $table->unsignedSmallInteger('completed_projects');
            $table->string('rating_label')->default('99% Rating');
            $table->text('quote');
            $table->string('image')->nullable();
            $table->string('room_chat')->nullable()->unique();
            $table->unsignedSmallInteger('sort_order')->default(0);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('experts');
    }
};