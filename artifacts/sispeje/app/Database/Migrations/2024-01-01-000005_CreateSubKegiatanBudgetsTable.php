<?php

namespace App\Database\Migrations;

use CodeIgniter\Database\Migration;

class CreateSubKegiatanBudgetsTable extends Migration
{
    public function up()
    {
        $this->forge->addField([
            'id' => ['type' => 'INT', 'constraint' => 11, 'unsigned' => true, 'auto_increment' => true],
            'sub_kegiatan_id' => ['type' => 'INT', 'constraint' => 11, 'unsigned' => true],
            'predefined_item_id' => ['type' => 'INT', 'constraint' => 11, 'unsigned' => true],
            'pagu' => ['type' => 'DECIMAL', 'constraint' => '20,2', 'default' => 0],
            'created_at' => ['type' => 'DATETIME', 'null' => true],
            'updated_at' => ['type' => 'DATETIME', 'null' => true],
        ]);
        $this->forge->addKey('id', true);
        $this->forge->addForeignKey('sub_kegiatan_id', 'sub_kegiatan', 'id', 'CASCADE', 'CASCADE');
        $this->forge->addForeignKey('predefined_item_id', 'predefined_items', 'id', 'CASCADE', 'CASCADE');
        $this->forge->createTable('sub_kegiatan_budgets');
    }

    public function down()
    {
        $this->forge->dropTable('sub_kegiatan_budgets', true);
    }
}
