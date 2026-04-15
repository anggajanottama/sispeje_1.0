<?= $this->extend('layouts/main') ?>
<?= $this->section('content') ?>

<?php $isAdmin = session()->get('role') === 'admin'; ?>

<div class="d-flex justify-content-between align-items-center mb-3">
    <div class="text-muted" style="font-size:.85rem"><?= count($items) ?> jenis belanja terdaftar</div>
    <?php if ($isAdmin): ?>
    <button class="btn btn-primary btn-sm" data-bs-toggle="modal" data-bs-target="#modalTambah">
        <i class="bi bi-plus-lg"></i> Tambah Jenis Belanja
    </button>
    <?php endif; ?>
</div>

<div class="card">
    <div class="card-header fw-semibold">Daftar Jenis Belanja</div>
    <div class="table-responsive">
        <table class="table table-hover mb-0">
            <thead class="table-light">
                <tr>
                    <th>Kode Rekening</th>
                    <th>Nama Jenis Belanja</th>
                    <th>Kategori</th>
                    <th>Keterangan</th>
                    <?php if ($isAdmin): ?><th class="text-center">Aksi</th><?php endif; ?>
                </tr>
            </thead>
            <tbody>
                <?php if (empty($items)): ?>
                <tr><td colspan="<?= $isAdmin ? 5 : 4 ?>" class="text-center text-muted py-4">Belum ada jenis belanja</td></tr>
                <?php else: ?>
                <?php foreach ($items as $item): ?>
                <tr>
                    <td><span class="badge bg-light text-dark border"><?= esc($item['kode_rekening'] ?? '-') ?></span></td>
                    <td class="fw-semibold" style="font-size:.875rem"><?= esc($item['name']) ?></td>
                    <td class="text-muted" style="font-size:.8rem"><?= esc($item['category'] ?? '-') ?></td>
                    <td class="text-muted" style="font-size:.8rem; max-width:200px">
                        <span class="text-truncate d-block"><?= esc($item['description'] ?? '-') ?></span>
                    </td>
                    <?php if ($isAdmin): ?>
                    <td class="text-center">
                        <div class="btn-group btn-group-sm">
                            <button class="btn btn-outline-secondary" data-bs-toggle="modal" data-bs-target="#modalEdit"
                                data-id="<?= $item['id'] ?>"
                                data-name="<?= esc($item['name']) ?>"
                                data-kode="<?= esc($item['kode_rekening'] ?? '') ?>"
                                data-category="<?= esc($item['category'] ?? '') ?>"
                                data-desc="<?= esc($item['description'] ?? '') ?>">
                                <i class="bi bi-pencil"></i>
                            </button>
                            <form method="post" action="<?= site_url('jenis-belanja/' . $item['id'] . '/hapus') ?>" class="d-inline"
                                onsubmit="return confirm('Hapus jenis belanja ini?')">
                                <?= csrf_field() ?>
                                <button class="btn btn-outline-danger"><i class="bi bi-trash"></i></button>
                            </form>
                        </div>
                    </td>
                    <?php endif; ?>
                </tr>
                <?php endforeach; ?>
                <?php endif; ?>
            </tbody>
        </table>
    </div>
</div>

<?php if ($isAdmin): ?>
<!-- Modal Tambah -->
<div class="modal fade" id="modalTambah" tabindex="-1">
    <div class="modal-dialog">
        <form method="post" action="<?= site_url('jenis-belanja') ?>" class="modal-content">
            <?= csrf_field() ?>
            <div class="modal-header">
                <h6 class="modal-title fw-semibold">Tambah Jenis Belanja</h6>
                <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body">
                <div class="mb-3">
                    <label class="form-label fw-semibold">Kode Rekening</label>
                    <input type="text" name="kode_rekening" class="form-control" placeholder="5.1.02.01">
                </div>
                <div class="mb-3">
                    <label class="form-label fw-semibold">Nama Jenis Belanja <span class="text-danger">*</span></label>
                    <input type="text" name="name" class="form-control" required>
                </div>
                <div class="mb-3">
                    <label class="form-label fw-semibold">Kategori</label>
                    <input type="text" name="category" class="form-control" placeholder="Belanja Pegawai / Barang / Modal">
                </div>
                <div class="mb-0">
                    <label class="form-label fw-semibold">Keterangan</label>
                    <textarea name="description" class="form-control" rows="2"></textarea>
                </div>
            </div>
            <div class="modal-footer">
                <button type="button" class="btn btn-outline-secondary" data-bs-dismiss="modal">Batal</button>
                <button type="submit" class="btn btn-primary">Simpan</button>
            </div>
        </form>
    </div>
</div>

<!-- Modal Edit -->
<div class="modal fade" id="modalEdit" tabindex="-1">
    <div class="modal-dialog">
        <form method="post" id="formEdit" class="modal-content">
            <?= csrf_field() ?>
            <div class="modal-header">
                <h6 class="modal-title fw-semibold">Edit Jenis Belanja</h6>
                <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body">
                <div class="mb-3">
                    <label class="form-label fw-semibold">Kode Rekening</label>
                    <input type="text" name="kode_rekening" id="editKode" class="form-control">
                </div>
                <div class="mb-3">
                    <label class="form-label fw-semibold">Nama Jenis Belanja <span class="text-danger">*</span></label>
                    <input type="text" name="name" id="editName" class="form-control" required>
                </div>
                <div class="mb-3">
                    <label class="form-label fw-semibold">Kategori</label>
                    <input type="text" name="category" id="editCategory" class="form-control">
                </div>
                <div class="mb-0">
                    <label class="form-label fw-semibold">Keterangan</label>
                    <textarea name="description" id="editDesc" class="form-control" rows="2"></textarea>
                </div>
            </div>
            <div class="modal-footer">
                <button type="button" class="btn btn-outline-secondary" data-bs-dismiss="modal">Batal</button>
                <button type="submit" class="btn btn-primary">Perbarui</button>
            </div>
        </form>
    </div>
</div>
<?php endif; ?>

<?= $this->endSection() ?>
<?= $this->section('scripts') ?>
<script>
const BASE_URL = '<?= site_url('') ?>';
document.getElementById('modalEdit')?.addEventListener('show.bs.modal', function(e) {
    const btn = e.relatedTarget;
    document.getElementById('editName').value     = btn.dataset.name;
    document.getElementById('editKode').value     = btn.dataset.kode;
    document.getElementById('editCategory').value = btn.dataset.category;
    document.getElementById('editDesc').value     = btn.dataset.desc;
    document.getElementById('formEdit').action    = BASE_URL + 'jenis-belanja/' + btn.dataset.id + '/edit';
});
</script>
<?= $this->endSection() ?>
