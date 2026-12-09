import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  ShieldAlert,
  AlertTriangle,
  Wallet,
  QrCode,
  Search,
  PlusCircle,
  CheckCircle2,
  XCircle,
  History,
  Layers,
  Lock,
  ExternalLink,
  RefreshCw,
  Factory,
  UserCheck,
  Eye,
  Database,
  Cpu,
  ScanLine,
  Info,
  Copy,
  Check,
  MapPin,
  Stamp,
  Filter,
  RotateCcw
} from 'lucide-react';

// ============================================================================
// UTILITAS KRIPTOGRAFI & SIMULASI SOLANA DEVNET
// ============================================================================

/**
 * Menghitung hash SHA-256 riil menggunakan Web Crypto API browser
 * untuk menjamin integritas metadata pita cukai sebelum dicatat "on-chain".
 */
async function generateSHA256(message) {
  try {
    const msgBuffer = new TextEncoder().encode(message);
    const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
  } catch (err) {
    // Fallback deterministik jika Web Crypto tidak tersedia di konteks tertentu
    let hash = 0;
    for (let i = 0; i < message.length; i++) {
      hash = (hash << 5) - hash + message.charCodeAt(i);
      hash |= 0;
    }
    return Math.abs(hash).toString(16).padStart(64, 'a');
  }
}

/**
 * Membuat simulasi Base58 Transaction Signature ala Solana Devnet
 */
function generateMockSolanaSignature() {
  const chars = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
  let result = '';
  for (let i = 0; i < 64; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

/**
 * Komponen QR Code SVG Deterministik berdasarkan string input (Nomor Seri)
 * Menghasilkan pola matriks QR unik tanpa bergantung pada gambar eksternal.
 */
function DeterministicQRCode({ value, size = 140 }) {
  const gridSize = 21;
  const cells = [];

  // Seed sederhana dari teks serial
  let seed = 0;
  for (let i = 0; i < value.length; i++) {
    seed = (seed * 31 + value.charCodeAt(i)) >>> 0;
  }

  const isFinderPattern = (r, c) => {
    // Kiri atas, kanan atas, kiri bawah
    if (r < 7 && c < 7) return true;
    if (r < 7 && c >= gridSize - 7) return true;
    if (r >= gridSize - 7 && c < 7) return true;
    return false;
  };

  const getFinderPixel = (r, c) => {
    const lr = r < 7 ? r : r - (gridSize - 7);
    const lc = c < 7 ? c : c - (gridSize - 7);
    if (lr === 0 || lr === 6 || lc === 0 || lc === 6) return true;
    if (lr >= 2 && lr <= 4 && lc >= 2 && lc <= 4) return true;
    return false;
  };

  for (let r = 0; r < gridSize; r++) {
    for (let c = 0; c < gridSize; c++) {
      let filled = false;
      if (isFinderPattern(r, c)) {
        filled = getFinderPixel(r, c);
      } else {
        const hashVal = ((seed ^ (r * 73856093) ^ (c * 19349663)) >>> 0) % 100;
        filled = hashVal < 48;
      }
      if (filled) {
        cells.push(<rect key={`${r}-${c}`} x={c} y={r} width={1} height={1} fill="#0f172a" />);
      }
    }
  }

  return (
    <div className="inline-flex flex-col items-center p-3 bg-white rounded-xl border-2 border-slate-200 shadow-sm">
      <svg
        width={size}
        height={size}
        viewBox={`-1 -1 ${gridSize + 2} ${gridSize + 2}`}
        className="block"
        aria-label={`QR Code untuk ${value}`}
      >
        <rect x="-1" y="-1" width={gridSize + 2} height={gridSize + 2} fill="#ffffff" />
        {cells}
      </svg>
      <span className="mt-2 text-[10px] font-mono font-semibold text-slate-600 tracking-wider">
        {value}
      </span>
    </div>
  );
}

// ============================================================================
// DATA DUMMY / SINTETIS AWAL (SESUAI BATASAN MODUL 1)
// ============================================================================

const KPPBC_AREAS = [
  { code: '060100', label: '060100 (Kudus / Jateng)' },
  { code: '060200', label: '060200 (Semarang / Jateng)' },
  { code: '070200', label: '070200 (Surabaya / Jatim)' },
  { code: '070100', label: '070100 (Malang / Jatim)' }
];

const INITIAL_PRODUCERS = [
  {
    id: 'PROD-01',
    name: 'PT Nusantara Kretek Sentosa (Dummy)',
    personalization: 'PT-NUSA-KRETEK',
    kppbcArea: '060100 (Kudus / Jateng)',
    nppbkc: '0401.1.00892 (Sintetis)',
    wallet: '7xK9pL2vR8nQ4wM1zB5cT9yH3jF6dG8sA4mPq',
    status: 'APPROVED',
    registeredAt: '2026-12-01 09:15 WIB'
  },
  {
    id: 'PROD-02',
    name: 'PR Jaya Abadi Tembakau (Dummy)',
    personalization: 'PR-JAYA-ABADI',
    kppbcArea: '070200 (Surabaya / Jatim)',
    nppbkc: '0402.1.00415 (Sintetis)',
    wallet: '9mV4kP7xW2nL8qR5tY1zC6bH3jD9fS2wE8rTn',
    status: 'APPROVED',
    registeredAt: '2026-12-03 14:20 WIB'
  },
  {
    id: 'PROD-03',
    name: 'PT Sinar Tembakau Mandiri (Dummy)',
    personalization: 'PT-SINAR-TEMBAKAU',
    kppbcArea: '060200 (Semarang / Jateng)',
    nppbkc: '0405.2.00199 (Sintetis)',
    wallet: '3cB8nM2vX7kL4pQ9wR5tZ1yH6jF3dG8sK2mLp',
    status: 'PENDING',
    registeredAt: '2026-12-09 16:40 WIB'
  }
];

const INITIAL_EXCISE_STAMPS = [
  {
    serialNumber: 'PC-2026-SKM1-0048192',
    brandName: 'Nusantara Gold 16 (Dummy)',
    category: 'SKM Gol. I - 16 Batang',
    fiscalYear: '2026',
    kppbcArea: '060100 (Kudus / Jateng)',
    personalization: 'PT-NUSA-KRETEK',
    embossCode: 'L06A-261209-B04',
    producerName: 'PT Nusantara Kretek Sentosa (Dummy)',
    producerWallet: '7xK9pL2vR8nQ4wM1zB5cT9yH3jF6dG8sA4mPq',
    sha256Hash: '8f4e2a9c4b11d08e3a7c5f9b2d6e1a0c8f4e2a9c4b11d08e3a7c5f9b2d6e71b0',
    txSignature: '5xKp9LmN2vR8nQ4wM1zB5cT9yH3jF6dG8sA4mPq7xK9pL2vR8nQ4wM1zB5cT9yH3',
    issuedAt: '2026-12-05 10:12:04 WIB',
    status: 'VALID',
    scanCount: 0,
    lastScannedAt: null
  },
  {
    serialNumber: 'PC-2026-SKT2-0091340',
    brandName: 'Lintingan Warisan 12 (Dummy)',
    category: 'SKT Gol. II - 12 Batang',
    fiscalYear: '2026',
    kppbcArea: '070200 (Surabaya / Jatim)',
    personalization: 'PR-JAYA-ABADI',
    embossCode: 'L07C-261115-B01',
    producerName: 'PR Jaya Abadi Tembakau (Dummy)',
    producerWallet: '9mV4kP7xW2nL8qR5tY1zC6bH3jD9fS2wE8rTn',
    sha256Hash: '4d91c7b2e5a803f6c1d4b9a2e7f0c5d8a1b4e9c2f7a0d3b6e9c2f5a8d1b4e7c0',
    txSignature: '3zQp7MnK4vR9nQ2wM8zB1cT6yH5jF2dG9sA7mPq2xK4pL9vR3nQ8wM5zB2cT7yH1',
    issuedAt: '2026-12-06 08:45:19 WIB',
    status: 'VALID',
    scanCount: 13, // Akan menjadi 14 saat dipindai di Skenario 2 -> Peringatan Pita Bekas
    lastScannedAt: '2026-12-09 18:10:22 WIB'
  },
  {
    serialNumber: 'PC-2026-FAKE-9990011',
    brandName: 'Sinar Ekstra Tiruan (Dummy)',
    category: 'SKM Gol. I - 16 Batang',
    fiscalYear: '2026',
    kppbcArea: '060200 (Semarang / Jateng)',
    personalization: 'PT-SINAR-TEMBAKAU',
    embossCode: 'L06B-261001-B02',
    producerName: 'PT Sinar Tembakau Mandiri (Dummy)',
    producerWallet: '3cB8nM2vX7kL4pQ9wR5tZ1yH6jF3dG8sK2mLp',
    sha256Hash: '2c26b46b68ffc68ff99b453c1d30413413422d706483bfa0f98a5e886266e7ae',
    txSignature: '9aBc3DeF6gHi9JkL2mNo5PqR8sTu1VwX4yZ7aBc3DeF6gHi9JkL2mNo5PqR8sTu1',
    issuedAt: '2026-12-07 13:30:00 WIB',
    status: 'REVOKED',
    scanCount: 5,
    lastScannedAt: '2026-12-09 20:05:11 WIB'
  }
];

const INITIAL_AUDIT_LOGS = [
  {
    id: 'LOG-104',
    timestamp: '2026-12-07 13:35:10 WIB',
    action: 'REVOKE_STAMP',
    actorRole: 'Admin Bea Cukai',
    actorWallet: 'AdminBC...9xZ1',
    serialNumber: 'PC-2026-FAKE-9990011',
    details: 'Pita dicabut (Ilegal - Pita Palsu / Emboss L06B-261001-B02 tidak cocok).',
    txSignature: '9aBc3DeF6gHi9JkL2mNo5PqR8sTu1VwX4yZ7aBc3DeF6gHi9JkL2mNo5PqR8sTu1'
  },
  {
    id: 'LOG-103',
    timestamp: '2026-12-06 08:45:19 WIB',
    action: 'ISSUE_STAMP',
    actorRole: 'Produsen Resmi',
    actorWallet: '9mV4...E8rTn',
    serialNumber: 'PC-2026-SKT2-0091340',
    details: 'Penerbitan SKT Gol. II (Area 070200, Emboss L07C-261115-B01) ke Solana Devnet.',
    txSignature: '3zQp7MnK4vR9nQ2wM8zB1cT6yH5jF2dG9sA7mPq2xK4pL9vR3nQ8wM5zB2cT7yH1'
  },
  {
    id: 'LOG-102',
    timestamp: '2026-12-05 10:12:04 WIB',
    action: 'ISSUE_STAMP',
    actorRole: 'Produsen Resmi',
    actorWallet: '7xK9...A4mPq',
    serialNumber: 'PC-2026-SKM1-0048192',
    details: 'Penerbitan SKM Gol. I (Area 060100, Emboss L06A-261209-B04) ke Solana Devnet.',
    txSignature: '5xKp9LmN2vR8nQ4wM1zB5cT9yH3jF6dG8sA4mPq7xK9pL2vR8nQ4wM1zB5cT9yH3'
  },
  {
    id: 'LOG-101',
    timestamp: '2026-12-01 09:15:00 WIB',
    action: 'WHITELIST_PRODUCER',
    actorRole: 'Admin Bea Cukai',
    actorWallet: 'AdminBC...9xZ1',
    serialNumber: 'PROD-01',
    details: 'Otorisasi wallet PT Nusantara Kretek Sentosa (Area 060100 Kudus).',
    txSignature: '2wEr5TyU8iOp1AsD4fGh7JkL0zXc3VbN6mQw2wEr5TyU8iOp1AsD4fGh7JkL0zXc3'
  }
];

// ============================================================================
// KOMPONEN UTAMA APLIKASI: CukaiGuard
// ============================================================================

export default function App() {
  // State Role & Simulasi Wallet (Maksimal 3 Role sesuai Modul 1)
  const [role, setRole] = useState('PUBLIC');
  const [walletConnected, setWalletConnected] = useState(false);
  const [walletAddress, setWalletAddress] = useState('');

  // State Navigasi Tab Utama (Disesuaikan otomatis per Role: Publik / Produsen / Admin)
  const [activeTab, setActiveTab] = useState('verify');

  // State Data Inti Aplikasi
  const [producers, setProducers] = useState(INITIAL_PRODUCERS);
  const [stamps, setStamps] = useState(INITIAL_EXCISE_STAMPS);
  const [auditLogs, setAuditLogs] = useState(INITIAL_AUDIT_LOGS);

  // State Tab 1: Verifikasi Publik & Pencocokan Emboss Fisik
  const [searchQuery, setSearchQuery] = useState('');
  const [isScanning, setIsScanning] = useState(false);
  const [verificationResult, setVerificationResult] = useState(null);
  const [physicalEmbossInput, setPhysicalEmbossInput] = useState('');
  const [embossMatchResult, setEmbossMatchResult] = useState(null);
  const [showTechnicalDetails, setShowTechnicalDetails] = useState(false);
  const [reportSubmitted, setReportSubmitted] = useState(null);

  // State Tab 2: Penerbitan Batch Pita Cukai & Emboss (Produsen)
  const [brandName, setBrandName] = useState('');
  const [category, setCategory] = useState('SKM Gol. I - 16 Batang');
  const [fiscalYear, setFiscalYear] = useState('2026');
  const [kppbcArea, setKppbcArea] = useState(KPPBC_AREAS[0].label);
  const [personalization, setPersonalization] = useState('PT-NUSA-KRETEK');
  const [embossInput, setEmbossInput] = useState('');
  const [serialInput, setSerialInput] = useState('');
  const [isIssuing, setIsIssuing] = useState(false);
  const [lastIssuedStamp, setLastIssuedStamp] = useState(null);
  const [formError, setFormError] = useState('');

  // State Tab 4: Filter Audit Trail
  const [auditFilter, setAuditFilter] = useState('ALL');

  // State UI Feedback (Toast & Copy)
  const [toast, setToast] = useState(null);
  const [copiedKey, setCopiedKey] = useState('');

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 3400);
  };

  const copyToClipboard = (text, key) => {
    navigator.clipboard?.writeText(text);
    setCopiedKey(key);
    showToast('Disalin ke clipboard.');
    setTimeout(() => setCopiedKey(''), 1800);
  };

  // Sinkronkan personalisasi pabrik default ketika mengganti area KPPBC
  useEffect(() => {
    if (kppbcArea.startsWith('070200')) {
      setPersonalization('PR-JAYA-ABADI');
    } else if (kppbcArea.startsWith('060200')) {
      setPersonalization('PT-SINAR-TEMBAKAU');
    } else {
      setPersonalization('PT-NUSA-KRETEK');
    }
  }, [kppbcArea]);

  // Handler Connect / Switch Role Wallet Simulasi & Sinkronisasi Tab Khusus Role
  const handleConnectWallet = (selectedRole = 'PRODUCER') => {
    setWalletConnected(true);
    setRole(selectedRole);

    if (selectedRole === 'PRODUCER') {
      setWalletAddress('7xK9pL2vR8nQ4wM1zB5cT9yH3jF6dG8sA4mPq');
      setActiveTab('producer');
      showToast('Terhubung ke Workspace Produsen Resmi (PT Nusantara Kretek Sentosa)');
    } else if (selectedRole === 'ADMIN') {
      setWalletAddress('AdminBC7xK9pL2vR8nQ4wM1zB5cT9yH3jF69xZ1');
      setActiveTab('admin');
      showToast('Terhubung ke Workspace Otoritas Admin Bea Cukai (Devnet)');
    } else {
      setWalletConnected(false);
      setWalletAddress('');
      setActiveTab('verify');
      showToast('Beralih ke Workspace Publik / Pedagang (Tanpa Login Wallet)', 'info');
    }
  };

  const handleDisconnect = () => {
    setWalletConnected(false);
    setWalletAddress('');
    setRole('PUBLIC');
    setActiveTab('verify');
    showToast('Dompet diputuskan. Kembali ke Workspace Publik.', 'info');
  };

  // Format alamat wallet terpotong
  const formatWallet = (addr) => {
    if (!addr) return '';
    return `${addr.slice(0, 4)}...${addr.slice(-4)}`;
  };

  // ==========================================================================
  // LOGIKA TAB 1: VERIFIKASI KEASLIAN PITA CUKAI PUBLIK & EMBOSS FISIK
  // ==========================================================================
  const executeVerification = (targetSerial) => {
    const cleanSerial = targetSerial.trim().toUpperCase();
    if (!cleanSerial) {
      showToast('Masukkan Nomor Seri Pita Cukai terlebih dahulu.', 'error');
      return;
    }

    setSearchQuery(cleanSerial);
    setIsScanning(true);
    setVerificationResult(null);
    setPhysicalEmbossInput('');
    setEmbossMatchResult(null);
    setShowTechnicalDetails(false);
    setReportSubmitted(null);

    setTimeout(() => {
      const foundIndex = stamps.findIndex(
        (item) => item.serialNumber.toUpperCase() === cleanSerial
      );

      if (foundIndex === -1) {
        setVerificationResult({
          statusType: 'ILLEGAL_UNREGISTERED',
          serialNumber: cleanSerial,
          stamp: null
        });
      } else {
        const currentStamp = stamps[foundIndex];
        const nowStr =
          new Date().toLocaleString('id-ID', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
          }) + ' WIB';

        const updatedScanCount = currentStamp.scanCount + 1;
        const updatedStamp = {
          ...currentStamp,
          scanCount: updatedScanCount,
          lastScannedAt: nowStr
        };

        const updatedStamps = [...stamps];
        updatedStamps[foundIndex] = updatedStamp;
        setStamps(updatedStamps);

        if (currentStamp.status === 'REVOKED') {
          setVerificationResult({
            statusType: 'ILLEGAL_REVOKED',
            serialNumber: cleanSerial,
            stamp: updatedStamp
          });
        } else if (updatedScanCount > 1) {
          setVerificationResult({
            statusType: 'WARNING_REUSED',
            serialNumber: cleanSerial,
            stamp: updatedStamp
          });
        } else {
          setVerificationResult({
            statusType: 'VALID_ORIGINAL',
            serialNumber: cleanSerial,
            stamp: updatedStamp
          });
        }
      }

      setIsScanning(false);
    }, 600);
  };

  // Fungsi Pencocokan Kode Emboss Fisik (Bawah Bungkus) vs Hash On-Chain
  const handleVerifyPhysicalEmboss = (e) => {
    e.preventDefault();
    if (!verificationResult?.stamp) return;

    const cleanInput = physicalEmbossInput.trim().toUpperCase();
    if (!cleanInput) {
      showToast('Ketik kode emboss yang tercetak di bawah bungkus rokok.', 'error');
      return;
    }

    const expectedEmboss = verificationResult.stamp.embossCode.toUpperCase();
    if (cleanInput === expectedEmboss) {
      setEmbossMatchResult({
        matched: true,
        input: cleanInput,
        expected: expectedEmboss
      });
      showToast('Kode Emboss fisik COCOK dengan catatan on-chain Solana Devnet!');
    } else {
      setEmbossMatchResult({
        matched: false,
        input: cleanInput,
        expected: expectedEmboss
      });
      showToast('PERINGATAN: Kode Emboss fisik TIDAK COCOK! Indikasi re-packaging / 2P 2B.', 'error');
    }
  };

  // Fungsi Simulasi Pelaporan Temuan Rokok Ilegal / Pita Bekas oleh Konsumen
  const handleSubmitConsumerReport = (serialCode, reasonText) => {
    const nowStr = new Date().toLocaleString('id-ID') + ' WIB';
    const ticketId = `LPR-${Math.floor(10000 + Math.random() * 89999)}`;
    const mockTx = generateMockSolanaSignature();

    setReportSubmitted({
      ticketId,
      serialCode,
      reasonText,
      reportedAt: nowStr
    });

    setAuditLogs((prev) => [
      {
        id: `LOG-${101 + prev.length}`,
        timestamp: nowStr,
        action: 'CONSUMER_REPORT',
        actorRole: 'Publik / Konsumen',
        actorWallet: 'Anonim (Off-Chain)',
        serialNumber: serialCode,
        details: `Laporan temuan publik (${ticketId}): ${reasonText}.`,
        txSignature: mockTx
      },
      ...prev
    ]);

    showToast(`Laporan temuan (${ticketId}) tercatat pada simulasi pengawasan.`);
  };

  // ==========================================================================
  // LOGIKA TAB 2: PENERBITAN SERTIFIKAT PITA CUKAI (PRODUSEN)
  // ==========================================================================
  const handleIssueStamp = async (e) => {
    e.preventDefault();
    setFormError('');

    const cleanBrand = brandName.trim();
    const cleanSerial = serialInput.trim().toUpperCase();
    const cleanPersonalization = personalization.trim().toUpperCase();
    const cleanEmboss = embossInput.trim().toUpperCase();

    if (cleanBrand.length < 3) {
      setFormError('Nama merek rokok sintetis minimal 3 karakter.');
      return;
    }
    if (!/^PC-[A-Z0-9-]+$/.test(cleanSerial)) {
      setFormError(
        'Format Nomor Seri harus diawali "PC-" (Contoh: PC-2026-SKM1-0051288).'
      );
      return;
    }
    if (cleanPersonalization.length < 4) {
      setFormError('Personalisasi pabrik minimal 4 karakter (Contoh: PT-NUSA-KRETEK).');
      return;
    }
    if (!/^[A-Z0-9-]{6,}$/.test(cleanEmboss)) {
      setFormError(
        'Format Kode Emboss kemasan tidak valid (Contoh: L06A-261209-B05).'
      );
      return;
    }
    if (stamps.some((s) => s.serialNumber.toUpperCase() === cleanSerial)) {
      setFormError(`Nomor seri ${cleanSerial} sudah terdaftar di jaringan Solana Devnet.`);
      return;
    }

    const activeProducer = producers.find((p) => p.wallet === walletAddress);
    if (!activeProducer || activeProducer.status !== 'APPROVED') {
      setFormError(
        'Wallet produsen Anda belum mendapatkan otorisasi (Whitelist) dari Admin Bea Cukai.'
      );
      return;
    }

    setIsIssuing(true);

    try {
      const nowStr =
        new Date().toLocaleString('id-ID', {
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit'
        }) + ' WIB';

      // Gabungkan seluruh parameter krusial (Nomor Seri + Kode Area + Personalisasi + Kode Emboss)
      const payloadToHash = JSON.stringify({
        serialNumber: cleanSerial,
        kppbcArea,
        personalization: cleanPersonalization,
        embossCode: cleanEmboss,
        brandName: cleanBrand,
        category,
        fiscalYear,
        issuer: activeProducer.wallet,
        timestamp: nowStr
      });

      const sha256Hash = await generateSHA256(payloadToHash);
      const txSignature = generateMockSolanaSignature();

      setTimeout(() => {
        const newStamp = {
          serialNumber: cleanSerial,
          brandName: cleanBrand,
          category,
          fiscalYear,
          kppbcArea,
          personalization: cleanPersonalization,
          embossCode: cleanEmboss,
          producerName: activeProducer.name,
          producerWallet: activeProducer.wallet,
          sha256Hash,
          txSignature,
          issuedAt: nowStr,
          status: 'VALID',
          scanCount: 0,
          lastScannedAt: null
        };

        setStamps((prev) => [newStamp, ...prev]);
        setAuditLogs((prev) => [
          {
            id: `LOG-${101 + prev.length}`,
            timestamp: nowStr,
            action: 'ISSUE_STAMP',
            actorRole: 'Produsen Resmi',
            actorWallet: formatWallet(activeProducer.wallet),
            serialNumber: cleanSerial,
            details: `Penerbitan ${category} | Area ${kppbcArea.split(' ')[0]} | Emboss ${cleanEmboss}.`,
            txSignature
          },
          ...prev
        ]);

        setLastIssuedStamp(newStamp);
        setBrandName('');
        setSerialInput('');
        setEmbossInput('');
        setIsIssuing(false);
        showToast(`Berhasil mencatat ${cleanSerial} & Emboss ${cleanEmboss} ke Solana Devnet!`);
      }, 750);
    } catch (error) {
      setIsIssuing(false);
      setFormError('Terjadi kesalahan saat menghasilkan hash kriptografi.');
    }
  };

  // ==========================================================================
  // LOGIKA TAB 3: OTORISASI & PENCABUTAN / AKTIVASI ULANG (ADMIN BEA CUKAI)
  // ==========================================================================
  const handleToggleProducerStatus = (producerId) => {
    const nowStr = new Date().toLocaleString('id-ID') + ' WIB';
    setProducers((prev) =>
      prev.map((prod) => {
        if (prod.id !== producerId) return prod;
        const nextStatus = prod.status === 'APPROVED' ? 'REVOKED' : 'APPROVED';
        const txSignature = generateMockSolanaSignature();

        setAuditLogs((logs) => [
          {
            id: `LOG-${101 + logs.length}`,
            timestamp: nowStr,
            action: nextStatus === 'APPROVED' ? 'WHITELIST_PRODUCER' : 'REVOKE_PRODUCER',
            actorRole: 'Admin Bea Cukai',
            actorWallet: formatWallet(walletAddress || 'AdminBC...9xZ1'),
            serialNumber: prod.id,
            details: `${nextStatus === 'APPROVED' ? 'Menyetujui' : 'Mencabut'} akses wallet ${prod.name} (${prod.kppbcArea}).`,
            txSignature
          },
          ...logs
        ]);

        showToast(
          `Status ${prod.name} diubah menjadi ${nextStatus === 'APPROVED' ? 'DISETUJUI' : 'SUSPENDED / DICABUT'}.`,
          nextStatus === 'APPROVED' ? 'success' : 'error'
        );

        return { ...prod, status: nextStatus };
      })
    );
  };

  const handleToggleStampStatus = (serialNumber) => {
    const nowStr = new Date().toLocaleString('id-ID') + ' WIB';
    const txSignature = generateMockSolanaSignature();

    setStamps((prev) =>
      prev.map((st) => {
        if (st.serialNumber !== serialNumber) return st;
        const nextStatus = st.status === 'VALID' ? 'REVOKED' : 'VALID';

        setAuditLogs((logs) => [
          {
            id: `LOG-${101 + logs.length}`,
            timestamp: nowStr,
            action: nextStatus === 'REVOKED' ? 'REVOKE_STAMP' : 'RESTORE_STAMP',
            actorRole: 'Admin Bea Cukai',
            actorWallet: formatWallet(walletAddress || 'AdminBC...9xZ1'),
            serialNumber,
            details:
              nextStatus === 'REVOKED'
                ? `Pita cukai dicabut oleh Otoritas Bea Cukai (Ditandai Ilegal / Emboss ${st.embossCode} tidak sesuai).`
                : `Status pita cukai ${serialNumber} diaktifkan kembali oleh Admin Bea Cukai.`,
            txSignature
          },
          ...logs
        ]);

        showToast(
          nextStatus === 'REVOKED'
            ? `Pita cukai ${serialNumber} resmi DICABUT & ditandai ILEGAL.`
            : `Pita cukai ${serialNumber} DIAKTIFKAN KEMBALI.`,
          nextStatus === 'REVOKED' ? 'error' : 'success'
        );

        return { ...st, status: nextStatus };
      })
    );
  };

  // Statistik Ringkas
  const totalStamps = stamps.length;
  const activeValidStamps = stamps.filter((s) => s.status === 'VALID' && s.scanCount <= 1).length;
  const duplicateWarningStamps = stamps.filter((s) => s.status === 'VALID' && s.scanCount > 1).length;
  const revokedStamps = stamps.filter((s) => s.status === 'REVOKED').length;

  // Filter Log Audit
  const filteredAuditLogs = auditLogs.filter((log) => {
    if (auditFilter === 'ALL') return true;
    if (auditFilter === 'REVOKE') return log.action.includes('REVOKE');
    if (auditFilter === 'ISSUE') return log.action.includes('ISSUE');
    if (auditFilter === 'WHITELIST') return log.action.includes('WHITELIST') || log.action.includes('RESTORE');
    return true;
  });

  // Definisi tab yang tersedia secara eksklusif untuk masing-masing role
  const roleTabs =
    role === 'PUBLIC'
      ? [{ id: 'verify', label: 'Workspace Publik: Cek Keaslian Pita & Emboss', icon: QrCode }]
      : role === 'PRODUCER'
      ? [
          { id: 'producer', label: '1. Penerbitan Batch & QR Generator', icon: PlusCircle },
          { id: 'producer-batches', label: '2. Daftar Batch Pabrik', icon: Factory }
        ]
      : [
          { id: 'admin', label: '1. Otorisasi Pabrik & Status Pita', icon: ShieldAlert },
          { id: 'audit', label: '2. Audit Trail & Statistik', icon: History },
          { id: 'architecture', label: '3. Arsitektur & Keamanan', icon: Layers }
        ];

  const currentProducer =
    producers.find((p) => p.wallet === walletAddress) || INITIAL_PRODUCERS[0];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-emerald-500/30">
      {/* NOTIFIKASI TOAST */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 max-w-sm animate-bounce">
          <div
            className={`flex items-center gap-3 px-4 py-3 rounded-xl shadow-2xl border text-sm font-medium ${
              toast.type === 'error'
                ? 'bg-rose-950/95 border-rose-500/60 text-rose-100'
                : toast.type === 'info'
                ? 'bg-slate-900/95 border-sky-500/60 text-sky-100'
                : 'bg-emerald-950/95 border-emerald-500/60 text-emerald-100'
            }`}
          >
            {toast.type === 'error' ? (
              <ShieldAlert className="w-5 h-5 text-rose-400 shrink-0" />
            ) : (
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            )}
            <span>{toast.message}</span>
          </div>
        </div>
      )}

      {/* ====================================================================
          HEADER & WALLET ROLE SWITCHER (3 ROLE MODUL 1)
         ==================================================================== */}
      <header className="sticky top-0 z-40 bg-slate-900/95 backdrop-blur-md border-b border-slate-800">
        <div className="max-w-6xl mx-auto px-4 py-3.5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          {/* Logo & Judul */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 via-teal-600 to-blue-800 flex items-center justify-center shadow-lg shadow-emerald-950/60">
                <ShieldCheck className="w-6 h-6 text-white" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-lg font-bold tracking-tight text-white">CukaiGuard</h1>
                  <span className="px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                    Solana Devnet (Simulasi Data Dummy)
                  </span>
                </div>
                <p className="text-xs text-slate-400">
                  Verifikasi Keaslian Pita Cukai, Kode Area KPPBC & Emboss Kemasan (2P 2B)
                </p>
              </div>
            </div>
          </div>

          {/* Role Switcher & Simulasi Connect Wallet */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold mr-1">
              Role:
            </span>

            <button
              onClick={() => handleConnectWallet('PUBLIC')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition flex items-center gap-1.5 border ${
                role === 'PUBLIC'
                  ? 'bg-sky-500/20 border-sky-400 text-sky-200'
                  : 'bg-slate-800/70 border-slate-700 text-slate-300 hover:bg-slate-800'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              Publik / Pedagang
            </button>

            <button
              onClick={() => handleConnectWallet('PRODUCER')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition flex items-center gap-1.5 border ${
                role === 'PRODUCER'
                  ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                  : 'bg-slate-800/70 border-slate-700 text-slate-300 hover:bg-slate-800'
              }`}
            >
              <Factory className="w-3.5 h-3.5" />
              Produsen Resmi
            </button>

            <button
              onClick={() => handleConnectWallet('ADMIN')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition flex items-center gap-1.5 border ${
                role === 'ADMIN'
                  ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                  : 'bg-slate-800/70 border-slate-700 text-slate-300 hover:bg-slate-800'
              }`}
            >
              <UserCheck className="w-3.5 h-3.5" />
              Admin Bea Cukai
            </button>

            {/* Indikator Status Wallet */}
            {walletConnected ? (
              <div className="flex items-center gap-2 pl-2 ml-1 border-l border-slate-700">
                <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-xs font-mono text-emerald-400">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  {formatWallet(walletAddress)}
                </div>
                <button
                  onClick={handleDisconnect}
                  title="Putuskan Wallet"
                  className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-950/60 text-slate-400 hover:text-rose-400 border border-slate-700 transition"
                >
                  <XCircle className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => handleConnectWallet('PRODUCER')}
                className="ml-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center gap-1.5 shadow-sm transition"
              >
                <Wallet className="w-3.5 h-3.5" />
                Connect Wallet
              </button>
            )}
          </div>
        </div>

        {/* ==================================================================
            NAVIGASI TERPISAH PER ROLE (PUBLIK / PRODUSEN / ADMIN)
           ================================================================== */}
        <nav className="max-w-6xl mx-auto px-4 flex overflow-x-auto no-scrollbar gap-1 border-t border-slate-800/80">
          {roleTabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-3 text-xs sm:text-sm font-medium whitespace-nowrap border-b-2 transition ${
                  isActive
                    ? 'border-emerald-400 text-emerald-400 bg-emerald-500/5'
                    : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </nav>
      </header>

      {/* ====================================================================
          KONTEN UTAMA BERDASARKAN ROLE & TAB AKTIF
         ==================================================================== */}
      <main className="max-w-6xl mx-auto px-4 py-6">
        {/* Banner Informasi Keamanan Modul 1 & Identitas Workspace Role */}
        <div className="mb-6 p-3 rounded-xl bg-slate-900/80 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <Lock className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>
              <strong className="text-slate-200">Mode Praktikum Modul 1:</strong> Menggunakan data sintetis pada simulasi <strong className="text-emerald-400">Solana Devnet</strong>. Sistem tidak pernah meminta <em>private key</em> atau <em>seed phrase</em>.
            </span>
          </div>
          <span className="font-mono text-[11px] text-slate-500">
            Workspace Aktif:{' '}
            <strong className="text-slate-200">
              {role === 'PUBLIC'
                ? 'PUBLIK / PEDAGANG'
                : role === 'PRODUCER'
                ? 'PRODUSEN RESMI'
                : 'ADMIN BEA CUKAI'}
            </strong>
          </span>
        </div>

        {/* ==================================================================
            WORKSPACE 1: PUBLIK / PEDAGANG — CEK KEASLIAN PITA & EMBOSS
           ================================================================== */}
        {role === 'PUBLIC' && activeTab === 'verify' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Kolom Kiri: Input Nomor Seri & Simulasi Scan QR */}
            <div className="lg:col-span-5 space-y-5">
              <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl">
                <div className="flex items-center gap-2.5 mb-2">
                  <div className="p-2 rounded-lg bg-emerald-500/15 text-emerald-400">
                    <ScanLine className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-white">Verifikasi Pita Cukai Publik</h2>
                    <p className="text-xs text-slate-400">
                      Cek keaslian pita cukai & kode emboss bawah bungkus rokok
                    </p>
                  </div>
                </div>

                {/* Form Pencarian Nomor Seri */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    executeVerification(searchQuery);
                  }}
                  className="mt-4 space-y-3"
                >
                  <label className="block text-xs font-semibold text-slate-300">
                    Nomor Seri Pita Cukai / Hasil Pindai QR
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Contoh: PC-2026-SKM1-0048192"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm font-mono text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                    />
                    <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
                  </div>

                  <button
                    type="submit"
                    disabled={isScanning}
                    className="w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-semibold text-sm flex items-center justify-center gap-2 transition shadow-lg shadow-emerald-950/50"
                  >
                    {isScanning ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        Memverifikasi Hash di Solana Devnet...
                      </>
                    ) : (
                      <>
                        <ShieldCheck className="w-4 h-4" />
                        Verifikasi Keaslian Sekarang
                      </>
                    )}
                  </button>
                </form>
              </div>
            </div>

            {/* Kolom Kanan: Kartu Hasil Verifikasi On-Chain & Pencocokan Emboss Fisik */}
            <div className="lg:col-span-7">
              {!verificationResult && !isScanning && (
                <div className="h-full min-h-[380px] p-8 rounded-2xl bg-slate-900/60 border border-dashed border-slate-800 flex flex-col items-center justify-center text-center">
                  <div className="w-14 h-14 rounded-2xl bg-slate-800 flex items-center justify-center mb-4 text-slate-400">
                    <QrCode className="w-7 h-7" />
                  </div>
                  <h3 className="text-base font-bold text-slate-200">
                    Siap Memverifikasi Kemasan Rokok
                  </h3>
                  <p className="text-xs text-slate-400 max-w-md mt-1.5 leading-relaxed">
                    Masukkan nomor seri pita cukai atau hasil pindai QR di sebelah kiri untuk mencocokkan <strong>Kode Area KPPBC</strong>, <strong>Personalisasi Pabrik</strong>, dan <strong>Kode Emboss Bawah Bungkus</strong> dengan catatan <em>on-chain</em>.
                  </p>
                  <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] text-slate-400 w-full max-w-lg">
                    <div className="p-2 rounded-lg bg-slate-950 border border-slate-800">
                      <strong className="text-rose-400 block">Polos</strong>
                      Tanpa Pita Cukai
                    </div>
                    <div className="p-2 rounded-lg bg-slate-950 border border-slate-800">
                      <strong className="text-rose-400 block">Palsu</strong>
                      Pita Tiruan / Hash Invalid
                    </div>
                    <div className="p-2 rounded-lg bg-slate-950 border border-slate-800">
                      <strong className="text-amber-400 block">Bekas</strong>
                      Pita Daur Ulang
                    </div>
                    <div className="p-2 rounded-lg bg-slate-950 border border-slate-800">
                      <strong className="text-rose-400 block">Berbeda</strong>
                      Emboss / Area Tak Cocok
                    </div>
                  </div>
                </div>
              )}

              {isScanning && (
                <div className="h-full min-h-[380px] p-8 rounded-2xl bg-slate-900 border border-slate-800 flex flex-col items-center justify-center text-center">
                  <RefreshCw className="w-10 h-10 text-emerald-400 animate-spin mb-3" />
                  <h3 className="text-sm font-bold text-white">
                    Mengambil Bukti Kriptografi dari Solana Devnet...
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">
                    Mencocokkan SHA-256 hash seri pita, kode area KPPBC, dan kode emboss kemasan
                  </p>
                </div>
              )}

              {verificationResult && !isScanning && (
                <div
                  className={`p-6 rounded-2xl border-2 shadow-2xl transition-all ${
                    verificationResult.statusType === 'VALID_ORIGINAL'
                      ? 'bg-emerald-950/25 border-emerald-500/70'
                      : verificationResult.statusType === 'WARNING_REUSED'
                      ? 'bg-amber-950/25 border-amber-500/70'
                      : 'bg-rose-950/25 border-rose-500/70'
                  }`}
                >
                  {/* Header Status Banner */}
                  <div className="flex items-start gap-4 pb-5 border-b border-slate-800">
                    <div
                      className={`p-3 rounded-2xl shrink-0 ${
                        verificationResult.statusType === 'VALID_ORIGINAL'
                          ? 'bg-emerald-500/20 text-emerald-400'
                          : verificationResult.statusType === 'WARNING_REUSED'
                          ? 'bg-amber-500/20 text-amber-400'
                          : 'bg-rose-500/20 text-rose-400'
                      }`}
                    >
                      {verificationResult.statusType === 'VALID_ORIGINAL' && (
                        <ShieldCheck className="w-8 h-8" />
                      )}
                      {verificationResult.statusType === 'WARNING_REUSED' && (
                        <AlertTriangle className="w-8 h-8" />
                      )}
                      {(verificationResult.statusType === 'ILLEGAL_REVOKED' ||
                        verificationResult.statusType === 'ILLEGAL_UNREGISTERED') && (
                        <ShieldAlert className="w-8 h-8" />
                      )}
                    </div>

                    <div className="flex-1">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider mb-1.5 ${
                          verificationResult.statusType === 'VALID_ORIGINAL'
                            ? 'bg-emerald-500 text-slate-950'
                            : verificationResult.statusType === 'WARNING_REUSED'
                            ? 'bg-amber-500 text-slate-950'
                            : 'bg-rose-600 text-white'
                        }`}
                      >
                        {verificationResult.statusType === 'VALID_ORIGINAL' &&
                          'VALID — TERVERIFIKASI ASLI & LEGAL'}
                        {verificationResult.statusType === 'WARNING_REUSED' &&
                          'TERPAKAI / WASPADA PITA BEKAS'}
                        {verificationResult.statusType === 'ILLEGAL_REVOKED' &&
                          'REVOKED (ILEGAL - PITA PALSU / EMBOSS TIDAK COCOK)'}
                        {verificationResult.statusType === 'ILLEGAL_UNREGISTERED' &&
                          'ROKOK ILEGAL (POLOS / TIDAK TERDAFTAR DI SOLANA DEVNET)'}
                      </span>

                      <h3 className="text-lg font-bold text-white">
                        {verificationResult.statusType === 'VALID_ORIGINAL' &&
                          `Pita Cukai Sah (${verificationResult.stamp.serialNumber})`}
                        {verificationResult.statusType === 'WARNING_REUSED' &&
                          `Pita Ini Sudah Dipindai ${verificationResult.stamp.scanCount} Kali!`}
                        {verificationResult.statusType === 'ILLEGAL_REVOKED' &&
                          'Pita Cukai Diblokir Otoritas Bea Cukai'}
                        {verificationResult.statusType === 'ILLEGAL_UNREGISTERED' &&
                          `Nomor Seri "${verificationResult.serialNumber}" Tidak Ditemukan`}
                      </h3>

                      <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                        {verificationResult.statusType === 'VALID_ORIGINAL' &&
                          'Pastikan 3 penanda fisik di bawah ini (Kode Area KPPBC, Personalisasi Pabrik, dan Kode Emboss bawah bungkus) sama persis dengan fisik kemasan.'}
                        {verificationResult.statusType === 'WARNING_REUSED' &&
                          'Frekuensi pemindaian tidak wajar terdeteksi. Waspada modus penggunaan ulang pita cukai bekas (daur ulang) atau penggandaan QR Code.'}
                        {verificationResult.statusType === 'ILLEGAL_REVOKED' &&
                          'Pita cukai ini terbukti menyalahi peruntukan/personalisasi atau emboss tidak cocok (2P 2B). Dilarang memperjualbelikan produk ini (UU No. 39 Tahun 2007).'}
                        {verificationResult.statusType === 'ILLEGAL_UNREGISTERED' &&
                          'Kemasan tanpa pita cukai terdaftar tergolong Rokok Ilegal (Polos/Palsu). Laporkan ke Bravo Bea Cukai 1500225.'}
                      </p>
                    </div>
                  </div>

                  {/* Detail Metadata On-Chain & Kotak Validasi Fisik (Area, Personalisasi, Emboss) */}
                  {verificationResult.stamp && (
                    <div className="mt-5 space-y-4 text-xs">
                      {/* 3 Kotak Validasi Fisik Utama */}
                      <div className="p-3.5 rounded-xl bg-slate-950/90 border border-slate-700/80">
                        <div className="text-[11px] font-bold uppercase tracking-wider text-sky-400 mb-2.5 flex items-center gap-1.5">
                          <Stamp className="w-3.5 h-3.5" />
                          Instruksi Validasi Fisik Kemasan & Pita Cukai:
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                          <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
                            <span className="text-[10px] text-slate-400 uppercase block">
                              1. Kode Area KPPBC
                            </span>
                            <strong className="text-white font-mono text-xs mt-0.5 block">
                              {verificationResult.stamp.kppbcArea}
                            </strong>
                          </div>
                          <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
                            <span className="text-[10px] text-slate-400 uppercase block">
                              2. Personalisasi Pabrik
                            </span>
                            <strong className="text-emerald-400 font-mono text-xs mt-0.5 block">
                              {verificationResult.stamp.personalization}
                            </strong>
                          </div>
                          <div className="p-2.5 rounded-lg bg-slate-900 border border-amber-500/40">
                            <span className="text-[10px] text-amber-300 uppercase block">
                              3. Emboss Bawah Bungkus
                            </span>
                            <strong className="text-amber-400 font-mono text-xs mt-0.5 block">
                              {verificationResult.stamp.embossCode}
                            </strong>
                          </div>
                        </div>

                        {/* Fitur Interaktif: Simulasi Cocokkan Emboss Fisik */}
                        <div className="mt-3 pt-3 border-t border-slate-800">
                          <form
                            onSubmit={handleVerifyPhysicalEmboss}
                            className="flex flex-col sm:flex-row gap-2"
                          >
                            <input
                              type="text"
                              value={physicalEmbossInput}
                              onChange={(e) => setPhysicalEmbossInput(e.target.value)}
                              placeholder={`Ketik emboss fisik (Coba: ${verificationResult.stamp.embossCode})`}
                              className="flex-1 px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs font-mono text-white placeholder-slate-500 focus:outline-none focus:border-sky-400"
                            />
                            <button
                              type="submit"
                              className="px-3.5 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white font-semibold text-xs whitespace-nowrap transition"
                            >
                              Simulasi Cocokkan Emboss Fisik
                            </button>
                          </form>

                          {embossMatchResult && (
                            <div
                              className={`mt-2.5 p-2.5 rounded-lg border text-xs flex items-center gap-2 ${
                                embossMatchResult.matched
                                  ? 'bg-emerald-950/60 border-emerald-500/50 text-emerald-200'
                                  : 'bg-rose-950/70 border-rose-500/60 text-rose-200'
                              }`}
                            >
                              {embossMatchResult.matched ? (
                                <>
                                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                                  <span>
                                    <strong>COCOK:</strong> Kode emboss fisik{' '}
                                    <code className="font-mono font-bold">
                                      {embossMatchResult.input}
                                    </code>{' '}
                                    identik dengan hash Solana Devnet. Kemasan asli!
                                  </span>
                                </>
                              ) : (
                                <>
                                  <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0" />
                                  <span>
                                    <strong>TIDAK COCOK (2P 2B):</strong> Fisik{' '}
                                    <code className="font-mono font-bold">
                                      {embossMatchResult.input}
                                    </code>{' '}
                                    ≠ On-Chain{' '}
                                    <code className="font-mono font-bold">
                                      {embossMatchResult.expected}
                                    </code>
                                    . Terindikasi pelanggaran <em>Berbeda / Re-packaging</em>!
                                  </span>
                                </>
                              )}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Grid Info Produk & Riwayat Scan */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800">
                          <span className="text-slate-400 block mb-0.5">Merek & Golongan Tarif</span>
                          <strong className="text-white text-sm block">
                            {verificationResult.stamp.brandName}
                          </strong>
                          <span className="text-emerald-400 font-medium">
                            {verificationResult.stamp.category} • TA {verificationResult.stamp.fiscalYear}
                          </span>
                        </div>

                        <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800">
                          <span className="text-slate-400 block mb-0.5">
                            Pabrik Penerbit & Scan Counter
                          </span>
                          <strong className="text-white text-sm block">
                            {verificationResult.stamp.producerName}
                          </strong>
                          <span
                            className={`font-semibold ${
                              verificationResult.stamp.scanCount > 1
                                ? 'text-amber-400'
                                : 'text-emerald-400'
                            }`}
                          >
                            Dipindai {verificationResult.stamp.scanCount}x •{' '}
                            {verificationResult.stamp.issuedAt}
                          </span>
                        </div>
                      </div>

                      {/* Hash & Bukti Solana Explorer */}
                      <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-slate-300 font-semibold">
                            Bukti Kriptografi & Blockchain (Opsional untuk Konsumen):
                          </span>
                          <button
                            type="button"
                            onClick={() => setShowTechnicalDetails((prev) => !prev)}
                            className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-sky-400 font-semibold text-[11px] transition"
                          >
                            {showTechnicalDetails ? 'Sembunyikan Detail Teknis' : 'Lihat Detail Teknis'}
                          </button>
                        </div>

                        {showTechnicalDetails && (
                          <div className="pt-2 space-y-2 border-t border-slate-800/80">
                            <div className="flex items-center justify-between">
                              <span className="text-slate-400 font-semibold">
                                SHA-256 Metadata Hash (Seri + Area + Personalisasi + Emboss):
                              </span>
                              <button
                                type="button"
                                onClick={() => copyToClipboard(verificationResult.stamp.sha256Hash, 'hash')}
                                className="text-emerald-400 hover:underline flex items-center gap-1"
                              >
                                {copiedKey === 'hash' ? (
                                  <>
                                    <Check className="w-3.5 h-3.5" /> Tersalin
                                  </>
                                ) : (
                                  <>
                                    <Copy className="w-3.5 h-3.5" /> Salin Hash
                                  </>
                                )}
                              </button>
                            </div>
                            <div className="font-mono text-[11px] text-emerald-300 break-all bg-slate-900 p-2 rounded-lg border border-slate-800/80">
                              {verificationResult.stamp.sha256Hash}
                            </div>

                            <div className="flex items-center justify-between pt-1">
                              <span className="text-slate-400 font-semibold">
                                Solana Devnet Tx Signature:
                              </span>
                              <a
                                href={`https://explorer.solana.com/tx/${verificationResult.stamp.txSignature}?cluster=devnet`}
                                target="_blank"
                                rel="noreferrer"
                                className="text-sky-400 hover:underline inline-flex items-center gap-1"
                              >
                                Solana Explorer <ExternalLink className="w-3 h-3" />
                              </a>
                            </div>
                            <div className="font-mono text-[11px] text-slate-400 truncate">
                              {verificationResult.stamp.txSignature}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Fitur Pelaporan Temuan Instan untuk Konsumen / Pedagang */}
                  <div className="mt-4 p-3.5 rounded-xl bg-slate-950/90 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                    <div>
                      <strong className="text-white block">
                        Menemukan Indikasi Rokok Ilegal / Pita Bekas / Emboss Janggal?
                      </strong>
                      <span className="text-slate-400">
                        Kanal resmi pengaduan: <strong>Bravo Bea Cukai 1500225</strong> atau catat simulasi laporan temuan.
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        handleSubmitConsumerReport(
                          verificationResult.serialNumber,
                          verificationResult.statusType
                        )
                      }
                      className="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-semibold text-xs whitespace-nowrap transition shrink-0"
                    >
                      Simulasi Lapor Temuan
                    </button>
                  </div>

                  {reportSubmitted && (
                    <div className="mt-3 p-3 rounded-xl bg-sky-950/50 border border-sky-500/40 text-xs text-sky-200">
                      <strong>Tiket Simulasi #{reportSubmitted.ticketId}</strong> tercatat untuk kode{' '}
                      <code className="font-mono font-bold">{reportSubmitted.serialCode}</code> pada{' '}
                      {reportSubmitted.reportedAt}. Data pelapor tidak diminta demi menjaga privasi.
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ==================================================================
            WORKSPACE 2: PRODUSEN RESMI — PENERBITAN BATCH & DAFTAR BATCH
           ================================================================== */}
        {role === 'PRODUCER' && activeTab === 'producer' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Form Penerbitan Batch */}
            <div className="lg:col-span-6 p-6 rounded-2xl bg-slate-900 border border-slate-800">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-base font-bold text-white">
                    Registrasi Batch Pita Cukai & Emboss
                  </h2>
                  <p className="text-xs text-slate-400">
                    Mengikat Nomor Seri, Kode Area KPPBC, & Emboss ke SHA-256 Hash
                  </p>
                </div>
                <span className="px-2.5 py-1 rounded-lg bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 text-[11px] font-semibold">
                  Wallet Terverifikasi
                </span>
              </div>

              {formError && (
                <div className="mb-4 p-3 rounded-xl bg-rose-950/60 border border-rose-500/50 text-xs text-rose-200 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              <form onSubmit={handleIssueStamp} className="space-y-3.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Nama Merek Produk (Dummy)
                    </label>
                    <input
                      type="text"
                      value={brandName}
                      onChange={(e) => setBrandName(e.target.value)}
                      placeholder="Contoh: Nusantara Gold 16"
                      className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Golongan Sigaret
                    </label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white focus:outline-none focus:border-emerald-500"
                    >
                      <option value="SKM Gol. I - 16 Batang">SKM Gol. I - 16 Batang</option>
                      <option value="SKT Gol. II - 12 Batang">SKT Gol. II - 12 Batang</option>
                      <option value="SPM Gol. I - 20 Batang">SPM Gol. I - 20 Batang</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Kode Area Pabrik / KPPBC
                    </label>
                    <select
                      value={kppbcArea}
                      onChange={(e) => setKppbcArea(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white focus:outline-none focus:border-emerald-500"
                    >
                      {KPPBC_AREAS.map((area) => (
                        <option key={area.code} value={area.label}>
                          {area.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Personalisasi Pabrik (10-15 Karakter)
                    </label>
                    <input
                      type="text"
                      value={personalization}
                      onChange={(e) => setPersonalization(e.target.value)}
                      placeholder="PT-NUSA-KRETEK"
                      className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm font-mono text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-xs font-semibold text-slate-300">
                        Nomor Seri Pita Cukai
                      </label>
                      <button
                        type="button"
                        onClick={() =>
                          setSerialInput(
                            `PC-2026-${category.slice(0, 3)}1-00${Math.floor(
                              10000 + Math.random() * 89999
                            )}`
                          )
                        }
                        className="text-[11px] text-emerald-400 hover:underline"
                      >
                        + Acak
                      </button>
                    </div>
                    <input
                      type="text"
                      value={serialInput}
                      onChange={(e) => setSerialInput(e.target.value)}
                      placeholder="PC-2026-SKM1-0051288"
                      className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs font-mono text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-xs font-semibold text-slate-300">
                        Kode Emboss Kemasan
                      </label>
                      <button
                        type="button"
                        onClick={() =>
                          setEmbossInput(
                            `L${kppbcArea.slice(0, 2)}A-261209-B0${Math.floor(
                              1 + Math.random() * 8
                            )}`
                          )
                        }
                        className="text-[11px] text-amber-400 hover:underline"
                      >
                        + Acak
                      </button>
                    </div>
                    <input
                      type="text"
                      value={embossInput}
                      onChange={(e) => setEmbossInput(e.target.value)}
                      placeholder="L06A-261209-B05"
                      className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs font-mono text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isIssuing}
                  className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-semibold text-sm flex items-center justify-center gap-2 transition shadow-lg"
                >
                  {isIssuing ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      Menghitung SHA-256 & Mengirim ke Devnet...
                    </>
                  ) : (
                    <>
                      <PlusCircle className="w-4 h-4" />
                      Terbitkan Sertifikat & Buat Label Emboss + QR
                    </>
                  )}
                </button>
              </form>
            </div>

            {/* Hasil QR Code & Ringkasan Label Emboss Siap Cetak */}
            <div className="lg:col-span-6 p-6 rounded-2xl bg-slate-900 border border-slate-800 flex flex-col justify-between">
              <div>
                <h3 className="text-base font-bold text-white mb-1">
                  Preview Label Emboss + QR Code Siap Cetak
                </h3>
                <p className="text-xs text-slate-400 mb-4">
                  Gabungan identifikasi fisik kemasan dan bukti digital Solana Devnet.
                </p>

                {lastIssuedStamp ? (
                  <div className="p-4 rounded-2xl bg-slate-950 border border-emerald-500/40 flex flex-col sm:flex-row items-center gap-5">
                    <DeterministicQRCode value={lastIssuedStamp.serialNumber} size={130} />
                    <div className="space-y-1.5 text-xs flex-1">
                      <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 font-semibold text-[11px]">
                        Tercatat di Solana Devnet
                      </span>
                      <div className="text-sm font-bold text-white">
                        {lastIssuedStamp.brandName}
                      </div>
                      <div className="text-slate-400">{lastIssuedStamp.category}</div>
                      <div className="p-2 rounded-lg bg-slate-900 border border-slate-800 font-mono text-[11px] space-y-0.5">
                        <div className="text-sky-400">
                          Area KPPBC: {lastIssuedStamp.kppbcArea}
                        </div>
                        <div className="text-emerald-400">
                          Personalisasi: {lastIssuedStamp.personalization}
                        </div>
                        <div className="text-amber-400 font-bold">
                          Emboss Fisik: {lastIssuedStamp.embossCode}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          handleConnectWallet('PUBLIC');
                          executeVerification(lastIssuedStamp.serialNumber);
                        }}
                        className="mt-2 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs inline-flex items-center gap-1.5"
                      >
                        <ScanLine className="w-3.5 h-3.5" />
                        Uji Scan Pita Ini di Workspace Publik
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="p-7 rounded-2xl bg-slate-950/60 border border-dashed border-slate-800 text-center">
                    <QrCode className="w-10 h-10 text-slate-600 mx-auto mb-2" />
                    <p className="text-xs text-slate-400">
                      Isi formulir di sebelah kiri untuk membuat kombinasi <strong>QR Code Pita Cukai</strong> dan <strong>Kode Emboss Kemasan</strong> baru.
                    </p>
                  </div>
                )}
              </div>

              {/* Ringkasan Status Whitelist Pabrik */}
              <div className="mt-5 pt-4 border-t border-slate-800 flex items-center justify-between text-xs">
                <div>
                  <span className="text-slate-400 block">Pabrik Aktif (Dummy):</span>
                  <strong className="text-white">{currentProducer.name}</strong>
                  <span className="block font-mono text-[11px] text-sky-400">
                    {currentProducer.kppbcArea} • {currentProducer.personalization}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('producer-batches')}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-emerald-400 font-semibold text-xs transition"
                >
                  Lihat Daftar Batch ({stamps.length}) →
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Tab Khusus Produsen: Daftar Batch Pita Cukai Terdaftar */}
        {role === 'PRODUCER' && activeTab === 'producer-batches' && (
          <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-white">
                  Daftar Batch Pita Cukai & Emboss Pabrik
                </h2>
                <p className="text-xs text-slate-400">
                  Menampilkan batch terdaftar beserta Kode Area KPPBC, Kode Emboss, dan status keabsahan dari Otoritas.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('producer')}
                className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold inline-flex items-center gap-1.5 self-start"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                Terbitkan Batch Baru
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400">
                    <th className="py-2.5 px-3 font-semibold">Nomor Seri Pita</th>
                    <th className="py-2.5 px-3 font-semibold">Merek & Golongan</th>
                    <th className="py-2.5 px-3 font-semibold">Area KPPBC & Personalisasi</th>
                    <th className="py-2.5 px-3 font-semibold">Kode Emboss</th>
                    <th className="py-2.5 px-3 font-semibold">Scan</th>
                    <th className="py-2.5 px-3 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {stamps.map((st) => (
                    <tr key={st.serialNumber} className="hover:bg-slate-800/30">
                      <td className="py-3 px-3 font-mono font-bold text-white">
                        {st.serialNumber}
                      </td>
                      <td className="py-3 px-3">
                        <div className="font-semibold text-slate-200">{st.brandName}</div>
                        <div className="text-[11px] text-slate-400">{st.category}</div>
                      </td>
                      <td className="py-3 px-3">
                        <div className="font-mono text-sky-300">{st.kppbcArea}</div>
                        <div className="font-mono text-[11px] text-emerald-400">
                          {st.personalization}
                        </div>
                      </td>
                      <td className="py-3 px-3 font-mono font-semibold text-amber-400">
                        {st.embossCode}
                      </td>
                      <td className="py-3 px-3 text-slate-300">{st.scanCount}x</td>
                      <td className="py-3 px-3">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            st.status === 'VALID'
                              ? 'bg-emerald-500/20 text-emerald-400'
                              : 'bg-rose-500/20 text-rose-400'
                          }`}
                        >
                          {st.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ==================================================================
            WORKSPACE 3: ADMIN BEA CUKAI — OTORISASI, AUDIT & ARSITEKTUR
           ================================================================== */}
        {role === 'ADMIN' && activeTab === 'admin' && (
          <div className="space-y-6">
            {/* Tabel 1: Whitelist Wallet Produsen */}
            <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800">
              <h2 className="text-base font-bold text-white mb-1">
                Tabel Whitelist Wallet Produsen & Kode Area KPPBC
              </h2>
              <p className="text-xs text-slate-400 mb-4">
                Otorisasi pabrik resmi sebelum diizinkan menerbitkan hash pita cukai dan emboss kemasan.
              </p>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400">
                      <th className="py-2.5 px-3 font-semibold">Nama Pabrik & Personalisasi</th>
                      <th className="py-2.5 px-3 font-semibold">Kode Area KPPBC</th>
                      <th className="py-2.5 px-3 font-semibold">Wallet Public Key</th>
                      <th className="py-2.5 px-3 font-semibold">Status</th>
                      <th className="py-2.5 px-3 font-semibold text-right">Aksi Otoritas</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70">
                    {producers.map((prod) => (
                      <tr key={prod.id} className="hover:bg-slate-800/30">
                        <td className="py-3 px-3">
                          <div className="font-bold text-white">{prod.name}</div>
                          <div className="font-mono text-[11px] text-emerald-400">
                            {prod.personalization} • NPPBKC: {prod.nppbkc}
                          </div>
                        </td>
                        <td className="py-3 px-3 font-mono text-sky-300">
                          {prod.kppbcArea}
                        </td>
                        <td className="py-3 px-3 font-mono text-slate-300">
                          {formatWallet(prod.wallet)}
                        </td>
                        <td className="py-3 px-3">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              prod.status === 'APPROVED'
                                ? 'bg-emerald-500/20 text-emerald-400'
                                : prod.status === 'PENDING'
                                ? 'bg-amber-500/20 text-amber-400'
                                : 'bg-rose-500/20 text-rose-400'
                            }`}
                          >
                            {prod.status}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-right">
                          <button
                            onClick={() => handleToggleProducerStatus(prod.id)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                              prod.status === 'APPROVED'
                                ? 'bg-rose-950/80 hover:bg-rose-900 text-rose-300 border border-rose-700/60'
                                : 'bg-emerald-600 hover:bg-emerald-500 text-white'
                            }`}
                          >
                            {prod.status === 'APPROVED' ? 'Suspend Wallet' : 'Approve Wallet'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Tabel 2: Pengawasan Batch Pita Cukai Terdaftar */}
            <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800">
              <h2 className="text-base font-bold text-white mb-1">
                Pengawasan Batch Pita Cukai & Penindakan (2P 2B)
              </h2>
              <p className="text-xs text-slate-400 mb-4">
                Cabut keabsahan pita cukai jika ditemukan penyalahgunaan emboss, salah area, atau pemalsuan di lapangan.
              </p>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400">
                      <th className="py-2.5 px-3 font-semibold">Nomor Seri Pita</th>
                      <th className="py-2.5 px-3 font-semibold">Kode Area KPPBC</th>
                      <th className="py-2.5 px-3 font-semibold">Kode Emboss</th>
                      <th className="py-2.5 px-3 font-semibold">Scan Count</th>
                      <th className="py-2.5 px-3 font-semibold">Status</th>
                      <th className="py-2.5 px-3 font-semibold text-right">Tindakan</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70">
                    {stamps.map((st) => (
                      <tr key={st.serialNumber} className="hover:bg-slate-800/30">
                        <td className="py-3 px-3">
                          <div className="font-mono font-bold text-white">{st.serialNumber}</div>
                          <div className="text-[11px] text-slate-400">
                            {st.brandName} ({st.personalization})
                          </div>
                        </td>
                        <td className="py-3 px-3 font-mono text-sky-300">{st.kppbcArea}</td>
                        <td className="py-3 px-3 font-mono font-semibold text-amber-400">
                          {st.embossCode}
                        </td>
                        <td className="py-3 px-3">
                          <span
                            className={`font-bold ${
                              st.scanCount > 1 ? 'text-amber-400' : 'text-slate-300'
                            }`}
                          >
                            {st.scanCount}x
                          </span>
                        </td>
                        <td className="py-3 px-3">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              st.status === 'VALID'
                                ? 'bg-emerald-500/20 text-emerald-400'
                                : 'bg-rose-500/20 text-rose-400'
                            }`}
                          >
                            {st.status}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-right">
                          {st.status === 'VALID' ? (
                            <button
                              onClick={() => handleToggleStampStatus(st.serialNumber)}
                              className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold transition"
                            >
                              Cabut / Revoke (Tandai Ilegal)
                            </button>
                          ) : (
                            <button
                              onClick={() => handleToggleStampStatus(st.serialNumber)}
                              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-emerald-400 border border-slate-700 text-xs font-semibold inline-flex items-center gap-1 transition"
                            >
                              <RotateCcw className="w-3 h-3" />
                              Aktifkan Kembali
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Tab Khusus Admin: Audit Trail & Statistik Pengawasan */}
        {role === 'ADMIN' && activeTab === 'audit' && (
          <div className="space-y-6">
            {/* Kartu Statistik Ringkas */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800">
                <span className="text-xs text-slate-400">Total Batch Terdaftar</span>
                <div className="text-2xl font-bold text-white mt-1">{totalStamps}</div>
                <span className="text-[11px] text-slate-500">Tercatat di Solana Devnet</span>
              </div>
              <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800">
                <span className="text-xs text-slate-400">Pita Valid (Normal)</span>
                <div className="text-2xl font-bold text-emerald-400 mt-1">{activeValidStamps}</div>
                <span className="text-[11px] text-emerald-500/80">Belum terindikasi duplikat</span>
              </div>
              <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800">
                <span className="text-xs text-slate-400">Indikasi Pita Bekas / Duplikat</span>
                <div className="text-2xl font-bold text-amber-400 mt-1">
                  {duplicateWarningStamps}
                </div>
                <span className="text-[11px] text-amber-500/80">Scan Count &gt; 1x</span>
              </div>
              <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800">
                <span className="text-xs text-slate-400">Pita Dicabut / Ilegal</span>
                <div className="text-2xl font-bold text-rose-400 mt-1">{revokedStamps}</div>
                <span className="text-[11px] text-rose-500/80">Pelanggaran 2P 2B</span>
              </div>
            </div>

            {/* Tabel Log Audit Kronologis dengan Filter */}
            <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                <div>
                  <h2 className="text-base font-bold text-white">
                    Jejak Audit Transparan (Immutable Audit Trail)
                  </h2>
                  <p className="text-xs text-slate-400">
                    Seluruh penerbitan, otorisasi area pabrik, dan pencabutan pita terekam kronologis.
                  </p>
                </div>

                <div className="flex items-center gap-1.5 flex-wrap">
                  <Filter className="w-3.5 h-3.5 text-slate-400 mr-1" />
                  {[
                    { id: 'ALL', label: 'Semua' },
                    { id: 'ISSUE', label: 'Penerbitan' },
                    { id: 'REVOKE', label: 'Pencabutan' },
                    { id: 'WHITELIST', label: 'Otorisasi' }
                  ].map((f) => (
                    <button
                      key={f.id}
                      onClick={() => setAuditFilter(f.id)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-medium transition ${
                        auditFilter === f.id
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400">
                      <th className="py-3 px-3 font-semibold">Waktu (Timestamp)</th>
                      <th className="py-3 px-3 font-semibold">Aksi</th>
                      <th className="py-3 px-3 font-semibold">Aktor / Wallet</th>
                      <th className="py-3 px-3 font-semibold">ID / Seri Pita</th>
                      <th className="py-3 px-3 font-semibold">Keterangan</th>
                      <th className="py-3 px-3 font-semibold">Tx Signature</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70">
                    {filteredAuditLogs.map((log) => (
                      <tr key={log.id} className="hover:bg-slate-800/30">
                        <td className="py-3 px-3 text-slate-400 whitespace-nowrap">
                          {log.timestamp}
                        </td>
                        <td className="py-3 px-3 whitespace-nowrap">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              log.action.includes('REVOKE')
                                ? 'bg-rose-500/20 text-rose-400'
                                : log.action.includes('ISSUE')
                                ? 'bg-emerald-500/20 text-emerald-400'
                                : 'bg-sky-500/20 text-sky-400'
                            }`}
                          >
                            {log.action}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-slate-300 whitespace-nowrap">
                          <div>{log.actorRole}</div>
                          <div className="font-mono text-[10px] text-slate-500">
                            {log.actorWallet}
                          </div>
                        </td>
                        <td className="py-3 px-3 font-mono font-semibold text-white whitespace-nowrap">
                          {log.serialNumber}
                        </td>
                        <td className="py-3 px-3 text-slate-300 max-w-xs">{log.details}</td>
                        <td className="py-3 px-3 font-mono text-[11px] text-emerald-400 whitespace-nowrap">
                          {log.txSignature.slice(0, 12)}...
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Tab Khusus Admin: Arsitektur On-Chain vs Off-Chain & Keamanan */}
        {role === 'ADMIN' && activeTab === 'architecture' && (
          <div className="space-y-6">
            {/* Kartu Statistik Ringkas */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800">
                <span className="text-xs text-slate-400">Total Batch Terdaftar</span>
                <div className="text-2xl font-bold text-white mt-1">{totalStamps}</div>
                <span className="text-[11px] text-slate-500">Tercatat di Solana Devnet</span>
              </div>
              <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800">
                <span className="text-xs text-slate-400">Pita Valid (Normal)</span>
                <div className="text-2xl font-bold text-emerald-400 mt-1">{activeValidStamps}</div>
                <span className="text-[11px] text-emerald-500/80">Belum terindikasi duplikat</span>
              </div>
              <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800">
                <span className="text-xs text-slate-400">Indikasi Pita Bekas / Duplikat</span>
                <div className="text-2xl font-bold text-amber-400 mt-1">
                  {duplicateWarningStamps}
                </div>
                <span className="text-[11px] text-amber-500/80">Scan Count &gt; 1x</span>
              </div>
              <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800">
                <span className="text-xs text-slate-400">Pita Dicabut / Ilegal</span>
                <div className="text-2xl font-bold text-rose-400 mt-1">{revokedStamps}</div>
                <span className="text-[11px] text-rose-500/80">Pelanggaran 2P 2B</span>
              </div>
            </div>

            {/* Tabel Log Audit Kronologis dengan Filter */}
            <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                <div>
                  <h2 className="text-base font-bold text-white">
                    Jejak Audit Transparan (Immutable Audit Trail)
                  </h2>
                  <p className="text-xs text-slate-400">
                    Seluruh penerbitan, otorisasi area pabrik, dan pencabutan pita terekam kronologis.
                  </p>
                </div>

                <div className="flex items-center gap-1.5 flex-wrap">
                  <Filter className="w-3.5 h-3.5 text-slate-400 mr-1" />
                  {[
                    { id: 'ALL', label: 'Semua' },
                    { id: 'ISSUE', label: 'Penerbitan' },
                    { id: 'REVOKE', label: 'Pencabutan' },
                    { id: 'WHITELIST', label: 'Otorisasi' }
                  ].map((f) => (
                    <button
                      key={f.id}
                      onClick={() => setAuditFilter(f.id)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-medium transition ${
                        auditFilter === f.id
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400">
                      <th className="py-3 px-3 font-semibold">Waktu (Timestamp)</th>
                      <th className="py-3 px-3 font-semibold">Aksi</th>
                      <th className="py-3 px-3 font-semibold">Aktor / Wallet</th>
                      <th className="py-3 px-3 font-semibold">ID / Seri Pita</th>
                      <th className="py-3 px-3 font-semibold">Keterangan</th>
                      <th className="py-3 px-3 font-semibold">Tx Signature</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70">
                    {filteredAuditLogs.map((log) => (
                      <tr key={log.id} className="hover:bg-slate-800/30">
                        <td className="py-3 px-3 text-slate-400 whitespace-nowrap">
                          {log.timestamp}
                        </td>
                        <td className="py-3 px-3 whitespace-nowrap">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              log.action.includes('REVOKE')
                                ? 'bg-rose-500/20 text-rose-400'
                                : log.action.includes('ISSUE')
                                ? 'bg-emerald-500/20 text-emerald-400'
                                : 'bg-sky-500/20 text-sky-400'
                            }`}
                          >
                            {log.action}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-slate-300 whitespace-nowrap">
                          <div>{log.actorRole}</div>
                          <div className="font-mono text-[10px] text-slate-500">
                            {log.actorWallet}
                          </div>
                        </td>
                        <td className="py-3 px-3 font-mono font-semibold text-white whitespace-nowrap">
                          {log.serialNumber}
                        </td>
                        <td className="py-3 px-3 text-slate-300 max-w-xs">{log.details}</td>
                        <td className="py-3 px-3 font-mono text-[11px] text-emerald-400 whitespace-nowrap">
                          {log.txSignature.slice(0, 12)}...
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ==================================================================
            TAB 5: ARSITEKTUR ON-CHAIN VS OFF-CHAIN & KEAMANAN (MODUL 1)
           ================================================================== */}
        {activeTab === 'architecture' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Penyimpanan Off-Chain */}
              <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800">
                <div className="flex items-center gap-2.5 mb-3">
                  <div className="p-2 rounded-lg bg-sky-500/15 text-sky-400">
                    <Database className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-white">
                      Data Off-Chain (Database & Storage)
                    </h3>
                    <p className="text-xs text-slate-400">
                      Data sensitif, privat, dan ukuran file besar
                    </p>
                  </div>
                </div>
                <ul className="space-y-2.5 text-xs text-slate-300 mt-4">
                  <li className="p-2.5 rounded-xl bg-slate-950 border border-slate-800">
                    <strong className="text-sky-400 block">Identitas Pabrik (NPPBKC & NPWP):</strong>
                    Disimpan terpisah demi perlindungan rahasia perusahaan dan regulasi privasi.
                  </li>
                  <li className="p-2.5 rounded-xl bg-slate-950 border border-slate-800">
                    <strong className="text-sky-400 block">Alamat Gudang & Kontak Pelapor:</strong>
                    Mencegah eksploitasi maupun intimidasi terhadap pelapor rokok ilegal.
                  </li>
                  <li className="p-2.5 rounded-xl bg-slate-950 border border-slate-800">
                    <strong className="text-sky-400 block">Dokumen Perizinan & Foto Kemasan:</strong>
                    Disimpan pada Object Storage karena biaya penyimpanan di blockchain tinggi.
                  </li>
                </ul>
              </div>

              {/* Penyimpanan On-Chain */}
              <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800">
                <div className="flex items-center gap-2.5 mb-3">
                  <div className="p-2 rounded-lg bg-emerald-500/15 text-emerald-400">
                    <Cpu className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-white">
                      Data On-Chain (Solana Devnet)
                    </h3>
                    <p className="text-xs text-slate-400">
                      Bukti integritas publik yang anti-manipulasi
                    </p>
                  </div>
                </div>
                <ul className="space-y-2.5 text-xs text-slate-300 mt-4">
                  <li className="p-2.5 rounded-xl bg-slate-950 border border-slate-800">
                    <strong className="text-emerald-400 block">
                      SHA-256 Hash (Seri + Kode Area KPPBC + Personalisasi + Emboss):
                    </strong>
                    Menjamin seluruh penanda fisik kemasan dan pita cukai terikat secara kriptografis.
                  </li>
                  <li className="p-2.5 rounded-xl bg-slate-950 border border-slate-800">
                    <strong className="text-emerald-400 block">Public Key Otoritas & Pabrik:</strong>
                    Membuktikan bahwa pita diterbitkan oleh entitas resmi yang masuk <em>whitelist</em>.
                  </li>
                  <li className="p-2.5 rounded-xl bg-slate-950 border border-slate-800">
                    <strong className="text-emerald-400 block">Status Pita & Scan Counter:</strong>
                    Mendeteksi pita cukai yang dicabut (<em>Revoked</em>) atau dipakai ulang (<em>Bekas</em>).
                  </li>
                </ul>
              </div>
            </div>

            {/* Ringkasan Mitigasi Ancaman Modul 1 */}
            <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800">
              <div className="flex items-center gap-2 mb-3">
                <Info className="w-5 h-5 text-amber-400" />
                <h3 className="text-base font-bold text-white">
                  Prinsip Keamanan Desain (Threat Mitigation Modul 1)
                </h3>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs text-slate-300">
                <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800">
                  <strong className="text-white block mb-1">1. Zero Private Key Exposure</strong>
                  Aplikasi tidak pernah meminta <em>seed phrase</em> atau <em>private key</em>. Autentikasi hanya menggunakan tanda tangan standar dompet.
                </div>
                <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800">
                  <strong className="text-white block mb-1">2. Validasi Silang Emboss & QR</strong>
                  Pencocokan kode emboss bawah bungkus dengan hash blockchain mencegah pemindahan QR asli ke kemasan rokok ilegal.
                </div>
                <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800">
                  <strong className="text-white block mb-1">3. Whitelist Role-Based Access</strong>
                  Hanya <em>public key</em> produsen yang telah diverifikasi Admin Bea Cukai yang dapat mencatat batch pita cukai baru.
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}