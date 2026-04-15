<?= $this->extend('layouts/main') ?>
<?= $this->section('content') ?>

<div class="d-flex justify-content-between align-items-center mb-3">
    <div></div>
    <button class="btn btn-primary btn-sm" data-bs-toggle="modal" data-bs-target="#modalTambah">
        <i class="bi bi-plus-lg"></i> Tambah Tahun Anggaran
    </button>
</div>

<div class="card">
    <div class="card-header fw-semibold">Daftar Tahun Anggaran</div>
    <div class="table-responsive">
        <table class="table table-hover mb-0">
            <thead class="table-light">
                <tr>
                    <th>Tahun</th>
                    <th>Label</th>
                    <th class="text-center">Status</th>
                    <th class="text-center">Aksi</th>
                </tr>
            </thead>
            <tbody>
                <?php if (empty($years)): ?>
                <tr><td colspan="4" class="text-center text-muted py-4">Belum ada tahun anggaran</td></tr>
                <?php else: ?>
                <?php foreach ($years as $y): ?>
                <tr>
                    <td class="fw-semibold"><?= esc($y['year']) ?></td>
                    <td><?= esc($y['label']) ?></td>
                    <td class="text-center">
                        <?php if ($y['is_active']): ?>
                        <span class="badge bg-success">Aktif</span>
                        <?php else: ?>
                        <form method="post" action="<?= site_url('tahun-anggaran/' . $y['id'] . '/aktifkan') ?>" class="d-inline">
                            <?= csrf_field() ?>
                            <button class="btn btn-outline-success btn-sm py-0 px-2" style="font-size:.75rem">Aktifkan</button>
                        </form>
                        <?php endif; ?>
                    </td>
                    <td class="text-center">
                        <div class="btn-group btn-group-sm">
                            <button class="btn btn-outline-secondary" data-bs-toggle="modal" data-bs-target="#modalEdit"
                                data-id="<?= $y['id'] ?>" data-year="<?= $y['year'] ?>" data-label="<?= esc($y['label']) ?>">
                                <i class="bi bi-pencil"></i>
                            </button>
                            <?php if (!$y['is_active']): ?>
                            <form method="post" action="<?= site_url('tahun-anggaran/' . $y['id'] . '/hapus') ?>" class="d-inline"
                                onsubmit="return confirm('Hapus tahun anggaran ini?')">
                                <?= csrf_field() ?>
                                <button class="btn btn-outline-danger"><i class="bi bi-trash"></i></button>
                            </form>
                            <?php endif; ?>
                        </div>
                    </td>
                </tr>
                <?php endforeach; ?>
                <?php endif; ?>
            </tbody>
        </table>
    </div>
</div>

<!-- Modal Tambah -->
<div class="modal fade" id="modalTambah" tabindex="-1">
    <div class="modal-dialog">
        <form method="post" action="<?= site_url('tahun-anggaran') ?>" class="modal-content">
            <?= csrf_field() ?>
            <div class="modal-header">
                <h6 class="modal-title fw-semibold">Tambah Tahun Anggaran</h6>
                <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body">
                <div class="mb-3">
                    <label class="form-label fw-semibold">Tahun <span class="text-danger">*</span></label>
                    <input type="number" name="year" class="form-control" placeholder="2025" min="2000" max="2100" required>
                </div>
                <div class="mb-0">
                    <label class="form-label fw-semibold">Label</label>
                    <input type="text" name="label" class="form-control" placeholder="TA 2025 (otomatis jika kosong)">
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
                <h6 class="modal-title fw-semibold">Edit Tahun Anggaran</h6>
                <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body">
                <div class="mb-3">
                    <label class="form-label fw-semibold">Tahun <span class="text-danger">*</span></label>
                    <input type="number" name="year" id="editYear" class="form-control" required>
                </div>
                <div class="mb-0">
                    <label class="form-label fw-semibold">Label</label>
                    <input type="text" name="label" id="editLabel" class="form-control">
                </div>
            </div>
            <div class="modal-footer">
                <button type="button" class="btn btn-outline-secondary" data-bs-dismiss="modal">Batal</button>
                <button type="submit" class="btn btn-primary">Perbarui</button>
            </div>
        </form>
    </div>
</div>

<?= $this->endSection() ?>
<?= $this->section('scripts') ?>
<script>
const BASE_URL = '<?= site_url('') ?>';
document.getElementById('modalEdit').addEventListener('show.bs.modal', function(e) {
    const btn = e.relatedTarget;
    document.getElementById('editYear').value  = btn.dataset.year;
    document.getElementById('editLabel').value = btn.dataset.label;
    document.getElementById('formEdit').action = BASE_URL + 'tahun-anggaran/' + btn.dataset.id + '/edit';
});
</script>
<?= $this->endSection() ?>
