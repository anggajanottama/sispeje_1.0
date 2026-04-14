<?php

namespace App\Database\Migrations;

use CodeIgniter\Database\Migration;

class CreateTransactionsTable extends Migration
{
    public function up()
    {
        $this->forge->addField([
            'id' => ['type' => 'INT', 'constraint' => 11, 'unsigned' => true, 'auto_increment' => true],
            'fiscal_year_id' => ['type' => 'INT', 'constraint' => 11, 'unsigned' => true],
            'sub_kegiatan_id' => ['type' => 'INT', 'constraint' => 11, 'unsigned' => true],
            'predefined_item_id' => ['type' => 'INT', 'constraint' => 11, 'unsigned' => true],
            'transaction_date' => ['type' => 'DATE'],
            'amount' => ['type' => 'DECIMAL', 'constraint' => '20,2'],
            'description' => ['type' => 'TEXT', 'null' => true],
            'archive_filename' => ['type' => 'VARCHAR', 'constraint' => 255, 'null' => true],
            'archive_data' => ['type' => 'LONGBLOB', 'null' => true],
            'archive_mime' => ['type' => 'VARCHAR', 'constraint' => 100, 'null' => true],
            'created_by' => ['type' => 'INT', 'constraint' => 11, 'unsigned' => true, 'null' => true],
            'created_at' => ['type' => 'DATETIME', 'null' => true],
            'updated_at' => ['type' => 'DATETIME', 'null' => true],
        ]);
        $this->forge->addKey('id', true);
        $this->forge->addForeignKey('fiscal_year_id', 'fiscal_years', 'id', 'CASCADE', 'CASCADE');
        $this->forge->addForeignKey('sub_kegiatan_id', 'sub_kegiatan', 'id', 'CASCADE', 'CASCADE');
        $this->forge->addForeignKey('predefined_item_id', 'predefined_items', 'id', 'CASCADE', 'CASCADE');
        $this->forge->createTable('transactions');
    }

    public function down()
    {
        $this->forge->dropTable('transactions', true);
    }
}
