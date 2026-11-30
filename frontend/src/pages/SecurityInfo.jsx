import { Info, KeyRound, ShieldCheck, FileLock2 } from 'lucide-react';

export default function SecurityInfo() {
  return (
    <div className="security-info-page">
      <div className="hero-card">
        <div className="hero-tag">SECURITY OVERVIEW</div>
        <h1 className="hero-title">How SecureVault protects your files</h1>
        <p className="hero-desc">
          Encryption happens before a file is stored in your vault. Keep your secret key safe:
          SecureVault cannot recover it for you.
        </p>
      </div>

      <div className="security-info-grid">
        <section className="card security-info-card">
          <ShieldCheck size={22} color="var(--primary)" />
          <h2>AES-256-GCM</h2>
          <p>
            AES is a 256-bit symmetric block cipher: the same secret key is used to encrypt and
            decrypt your file. GCM adds authenticated encryption, so changes to encrypted data
            can be detected during decryption.
          </p>
        </section>

        <section className="card security-info-card">
          <KeyRound size={22} color="var(--primary)" />
          <h2>Key derivation</h2>
          <p>
            SecureVault uses scrypt to derive an encryption key from your secret key and a
            randomly generated 16-byte salt. The salt is stored with the encrypted file and is
            not a replacement for your secret key.
          </p>
        </section>

        <section className="card security-info-card">
          <FileLock2 size={22} color="var(--primary)" />
          <h2>Encrypted file structure</h2>
          <p>The .enc file is arranged as:</p>
          <code className="security-file-format">[SVLT (4B)] + [Salt (16B)] + [IV (12B)] + [AuthTag (16B)] + [Ciphertext]</code>
        </section>

        <section className="card security-info-card">
          <Info size={22} color="var(--primary)" />
          <h2>Zero-Knowledge key policy</h2>
          <p>
            Your secret encryption keys are never stored in Firebase or on disk. If you lose the
            key, SecureVault cannot decrypt the corresponding file; keep a safe copy somewhere
            only you can access.
          </p>
        </section>
      </div>
    </div>
  );
}
