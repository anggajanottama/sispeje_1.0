<?php

namespace App\Database\Migrations;

use CodeIgniter\Database\Migration;

class CreateSubKegiatanTable extends Migration
{
    public function up()
    {
        $this->forge->addField([
            'id' => ['type' => 'INT', 'constraint' => 11, 'unsigned' => true, 'auto_increment' => true],
            'fiscal_year_id' => ['type' => 'INT', 'constraint' => 11, 'unsigned' => true],
            'code' => ['type' => 'VARCHAR', 'constraint' => 50],
            'name' => ['type' => 'VARCHAR', 'constraint' => 300],
            'description' => ['type' => 'TEXT', 'null' => true],
            'pagu' => ['type' => 'DECIMAL', 'constraint' => '20,2', 'default' => 0],
            'created_at' => ['type' => 'DATETIME', 'null' => true],
            'updated_at' => ['type' => 'DATETIME', 'null' => true],
        ]);
        $this->forge->addKey('id', true);
        $this->forge->addForeignKey('fiscal_year_id', 'fiscal_years', 'id', 'CASCADE', 'CASCADE');
        $this->forge->createTable('sub_kegiatan');
    }

    public function down()
    {
        $this->forge->dropTable('sub_kegiatan', true);
    }
}
