<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('stock_movements', function (Blueprint $table) {
            $table->foreignId('batch_id')->nullable()->after('id')->constrained('stock_movements');
            $table->foreignId('sale_item_id')->nullable()->after('batch_id')->constrained();
            $table->index(['product_id', 'batch_id']);
            $table->index('sale_item_id');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('stock_movements', function (Blueprint $table) {
            $table->dropIndex(['product_id', 'batch_id']);
            $table->dropIndex(['sale_item_id']);
            $table->dropConstrainedForeignId('sale_item_id');
            $table->dropConstrainedForeignId('batch_id');
        });
    }
};
