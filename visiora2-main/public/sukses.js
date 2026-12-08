// Tombol unduh bukti -> membuka dialog cetak / simpan PDF
document.getElementById('btnDownload').addEventListener('click', function () {
  window.print();
});

// (Opsional) Isi data dinamis lewat URL, contoh:
// ?amount=45000000&order=VSR-2026-8891&rrn=992810482910
const params = new URLSearchParams(window.location.search);
const transactionTime = params.get('transactionTime');
if (transactionTime) {
  const date = new Date(transactionTime);
  if (!Number.isNaN(date.getTime())) {
    const parts = new Intl.DateTimeFormat('id-ID', {
      timeZone: 'Asia/Jakarta',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    }).formatToParts(date);
    const getPart = (type) => {
      const part = parts.find((value) => value.type === type);
      return part ? part.value : '';
    };
    document.getElementById('trxTime').textContent =
      `${getPart('day')} ${getPart('month')} ${getPart('year')}, ${getPart('hour')}:${getPart('minute')} WIB`;
  }
}
if (params.get('amount')) {
  document.getElementById('amount').textContent =
    'Rp ' + Number(params.get('amount')).toLocaleString('id-ID');
}
if (params.get('order')) {
  document.getElementById('orderId').textContent = '#' + params.get('order');
}
if (params.get('rrn')) {
  document.getElementById('rrn').textContent = 'QRIS-' + params.get('rrn');
}
if (params.get('method') === 'va') {
  const bank = params.get('bank');
  const supportedBanks = ['BCA', 'BNI', 'BRI'];
  const bankLabel = supportedBanks.includes(bank) ? `${bank} ` : '';
  document.getElementById('paymentMethod').textContent = `${bankLabel}Virtual Account`;
  document.getElementById('rrn').textContent = 'VA-992810482910';
}