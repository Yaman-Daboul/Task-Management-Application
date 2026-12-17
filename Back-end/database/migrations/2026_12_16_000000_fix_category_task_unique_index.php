<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * The original category_task migration called $table->unique('task_id', 'category_id'),
 * which creates a UNIQUE index named "category_id" on task_id ALONE. That means every task
 * could have only ONE category. This replaces it with a composite unique (task_id, category_id).
 *
 * The composite index is added first because the task_id foreign key needs an index on that column.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('category_task', function (Blueprint $table) {
            $table->unique(['task_id', 'category_id'], 'category_task_task_id_category_id_unique');
        });

        Schema::table('category_task', function (Blueprint $table) {
            $table->dropUnique('category_id');
        });
    }

    public function down(): void
    {
        Schema::table('category_task', function (Blueprint $table) {
            $table->unique('task_id', 'category_id');
        });

        Schema::table('category_task', function (Blueprint $table) {
            $table->dropUnique('category_task_task_id_category_id_unique');
        });
    }
};
