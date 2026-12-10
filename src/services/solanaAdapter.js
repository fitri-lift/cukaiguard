// ============================================================================
// SERVICE / ADAPTER SIMULASI BLOCKCHAIN SOLANA (MODUL 2)
// Catatan: Pada Modul 3 & 4, fungsi simulasi di file ini akan diganti dengan
// koneksi Phantom Wallet asli dan instruksi Smart Contract Anchor (simpan_bukti).
// ============================================================================

/**
 * Menghitung hash SHA-256 riil menggunakan Web Crypto API browser
 * untuk mengikat metadata pita cukai + kode area KPPBC + personalisasi + emboss.
 */
export async function generateSHA256Metadata(message) {
  try {
    const msgBuffer = new TextEncoder().encode(message);
    const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
  } catch (err) {
    let hash = 0;
    for (let i = 0; i < message.length; i++) {
      hash = (hash << 5) - hash + message.charCodeAt(i);
      hash |= 0;
    }
    return Math.abs(hash).toString(16).padStart(64, 'a');
  }
}

/**
 * Membuat simulasi Transaction Signature bergaya Base58 Solana Devnet
 * (Bukan format 0x Ethereum).
 * [MODUL 4]: Akan diganti dengan signature transaksi asli dari sendAndConfirmTransaction().
 */
export function generateSimulatedSolanaSignature() {
  const base58Chars = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
  let signature = '';
  for (let i = 0; i < 64; i++) {
    signature += base58Chars.charAt(Math.floor(Math.random() * base58Chars.length));
  }
  return signature;
}

/**
 * Simulasi koneksi wallet berdasarkan peran (Role).
 * [MODUL 3]: Akan diganti dengan window.solana.connect() dari ekstensi Phantom Wallet.
 */
export function connectSimulatedWallet(role) {
  if (role === 'PRODUCER') {
    return {
      connected: true,
      publicKey: '7xK9pL2vR8nQ4wM1zB5cT9yH3jF6dG8sA4mPq',
      label: 'Produsen Resmi (PT Nusantara Kretek Sentosa)'
    };
  }
  if (role === 'ADMIN') {
    return {
      connected: true,
      publicKey: 'AdminBC7xK9pL2vR8nQ4wM1zB5cT9yH3jF69xZ1',
      label: 'Otoritas Admin Bea Cukai'
    };
  }
  return {
    connected: false,
    publicKey: '',
    label: 'Publik / Pedagang'
  };
}