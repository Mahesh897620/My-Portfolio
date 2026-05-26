import { useState, useRef } from 'react'
import { motion } from 'framer-motion'
import { QRCodeSVG as QRCode } from 'qrcode.react'
import emailjs from '@emailjs/browser'
import toast from 'react-hot-toast'
import { Copy, Check, Download, Mail, Github, Linkedin, MapPin, Send, Loader } from 'lucide-react'
import { personalInfo } from '../constants/data'
import { trackContactSubmit } from '../lib/analytics'

const SUBJECT_OPTIONS = [
  { value: 'project', label: '💼 Project Inquiry' },
  { value: 'freelance', label: '💰 Freelance Opportunity' },
  { value: 'internship', label: '🎓 Internship / Job Offer' },
  { value: 'collaboration', label: '🤝 Collaboration' },
  { value: 'other', label: '💬 Other' },
]

const MAX_MESSAGE_LENGTH = 1000

// ── Floating Label Input ──
const FloatingLabelInput = ({ label, name, type = 'text', required, value, onChange }) => {
    return (
        <div className="relative">
            <input
                id={name}
                name={name}
                type={type}
                placeholder=" "
                autoComplete="off"
                required={required}
                value={value}
                onChange={onChange}
                className="w-full px-4 py-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 border-2 transition-all text-slate-900 dark:text-slate-100 placeholder:text-transparent peer border-cyan-400/20 dark:border-cyan-500/20 focus:border-cyan-500"
            />
            <label
                htmlFor={name}
                className="absolute left-4 transition-all pointer-events-none font-mono text-sm top-3 text-slate-500 dark:text-slate-400 peer-placeholder-shown:top-3 peer-focus:top-1 peer-focus:text-cyan-500 dark:peer-focus:text-cyan-400 peer-focus:text-xs"
            >
                {label}
            </label>
        </div>
    )
}

// ── Contact Card (Email, GitHub, LinkedIn) ──
const ContactCardClickable = ({ icon: Icon, label, value, action, color }) => {
  const [copied, setCopied] = useState(false)

  const handleClick = () => {
    if (action === 'copy') {
      navigator.clipboard.writeText(value)
      setCopied(true)
      toast.success(`Copied ${label} to clipboard!`, {
        position: 'bottom-center',
        className: 'font-mono text-sm bg-bg-tertiary text-text-primary border border-neon-cyan/50',
      });
      setTimeout(() => setCopied(false), 2000)
    } else if (action === 'open') {
      window.open(value, '_blank')
    }
  }

  const colorClasses = {
    cyan: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/30',
    purple: 'text-purple-400 bg-purple-500/10 border-purple-500/30',
    green: 'text-green-400 bg-green-500/10 border-green-500/30',
  }

  const bgColor = colorClasses[color] || colorClasses.cyan

  return (
    <motion.button
      onClick={handleClick}
      whileHover={{ scale: 1.03, y: -3 }}
      whileTap={{ scale: 0.98 }}
      className={`w-full p-4 rounded-lg border hover:shadow-lg transition-all text-left group ${bgColor} hover:border-current`}
    >
      <div className="flex items-center gap-4">
        <div className={`p-3 rounded-lg`}>
          <Icon size={22} />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-xs text-text-tertiary font-mono uppercase tracking-wider">{label}</p>
          <p className="text-sm text-text-primary truncate font-semibold">{value.replace('https://', '')}</p>
        </div>
        {action === 'copy' && (
          copied ? <Check size={18} className="text-green-400" /> : <Copy size={18} className="text-text-tertiary" />
        )}
      </div>
    </motion.button>
  )
}

// ── vCard QR Code ──
const VCardQRCode = () => {
  const [isDownloaded, setIsDownloaded] = useState(false)
  const qrCodeRef = useRef(null)

  const vCardData = `BEGIN:VCARD
VERSION:3.0
FN:${personalInfo.name}
TITLE:${personalInfo.title}
EMAIL:${personalInfo.email}
TEL;TYPE=work,voice:${personalInfo.phone}
ADR;TYPE=work:;;${personalInfo.location};;;
URL:${personalInfo.website}
ORG:Elder AI
END:VCARD`

  const downloadQRCode = () => {
    const svgElement = qrCodeRef.current.querySelector('svg')
    const svgData = new XMLSerializer().serializeToString(svgElement)
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')
    const img = new Image()

    img.onload = () => {
      canvas.width = img.width
      canvas.height = img.height
      ctx.drawImage(img, 0, 0)
      const pngFile = canvas.toDataURL('image/png')
      const downloadLink = document.createElement('a')
      downloadLink.download = 'Mahesh_Thatiparthi_vCard.png'
      downloadLink.href = pngFile
      downloadLink.click()
      setIsDownloaded(true)
      setTimeout(() => setIsDownloaded(false), 2000)
    }
    img.src = 'data:image/svg+xml;base64,' + btoa(svgData)
  }

  return (
    <div className="text-center p-6 bg-bg-tertiary/50 rounded-lg border border-border-color">
      <h3 className="font-bold text-text-primary mb-2">Scan to Connect</h3>
      <p className="text-xs text-text-secondary font-mono mb-4">Add me to your contacts</p>
      <div ref={qrCodeRef} className="flex justify-center p-2 bg-white rounded-md">
        <QRCode
          value={vCardData}
          size={160}
          bgColor="#FFFFFF"
          fgColor="#0D1117"
          level="Q"
        />
      </div>
      <motion.button
        onClick={downloadQRCode}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className="w-full mt-4 flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-neon-cyan/20 text-neon-cyan hover:bg-neon-cyan/40 transition-colors text-sm font-mono"
      >
        {isDownloaded ? <Check size={16} /> : <Download size={16} />}
        {isDownloaded ? 'Downloaded!' : 'Download QR'}
      </motion.button>
    </div>
  )
}

const GlassCard = ({ children }) => (
    <div className="p-8 rounded-xl border-2 border-cyan-500/20 dark:border-cyan-500/20 bg-slate-50 dark:bg-slate-900/50 backdrop-blur-sm">
      {children}
    </div>
  );

// ── Main Contact Page Component ──
const Contact = () => {
  const form = useRef()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formData, setFormData] = useState({
    user_name: '',
    user_email: '',
    subject: '',
    message: '',
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const sendEmail = (e) => {
    e.preventDefault()
    setIsSubmitting(true)

    const toastId = toast.loading('Sending message...', {
      position: 'bottom-center',
      className: 'font-mono text-sm bg-bg-tertiary text-text-primary border border-border-color',
    });

    const templateParams = {
      ...formData,
      to_email: 'thatiparthimahesh31@gmail.com', // Explicitly set recipient
    };

    emailjs
      .send(
        import.meta.env.VITE_EMAILJS_SERVICE_ID,
        import.meta.env.VITE_EMAILJS_TEMPLATE_ID,
        templateParams,
        import.meta.env.VITE_EMAILJS_PUBLIC_KEY
      )
      .then(
        () => {
          toast.success('Message sent successfully!', { id: toastId });
          setFormData({ user_name: '', user_email: '', subject: '', message: '' });
          trackContactSubmit(formData.subject);
        },
        (error) => {
          toast.error(`Failed: ${error.text}. Check console.`, { id: toastId });
          console.error('EMAILJS ERROR:', error);
        }
      )
      .finally(() => {
        setIsSubmitting(false)
      });
  };

  return (
    <motion.div
      id="contact"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.5 }}
      className="max-w-6xl mx-auto py-12 px-4"
    >
      <header className="text-center mb-12">
        <h1 className="text-4xl md:text-5xl font-bold text-text-primary tracking-tighter">Get in Touch</h1>
        <p className="mt-4 text-lg text-text-secondary max-w-2xl mx-auto">
          I'm always open to discussing new projects, freelance opportunities, or ideas for collaboration.
        </p>
      </header>

      <div className="grid md:grid-cols-3 gap-8">
        {/* Left Column: Contact Info & QR */}
        <div className="md:col-span-1 space-y-6">
          <ContactCardClickable icon={Mail} label="Email" value={personalInfo.email} action="copy" color="cyan" />
          <ContactCardClickable icon={Github} label="GitHub" value={personalInfo.social.github} action="open" color="purple" />
          <ContactCardClickable icon={Linkedin} label="LinkedIn" value={personalInfo.social.linkedin} action="open" color="green" />
          <VCardQRCode />
        </div>

        {/* Right Column: Contact Form */}
        <div className="md:col-span-2">
          <GlassCard>
            <form ref={form} onSubmit={sendEmail} className="p-8 space-y-6">
              <h2 className="text-2xl font-bold text-text-primary">Send me a message</h2>
              
              <div className="grid sm:grid-cols-2 gap-6">
                <FloatingLabelInput label="Your Name" name="user_name" type="text" required value={formData.user_name} onChange={handleInputChange} />
                <FloatingLabelInput label="Your Email" name="user_email" type="email" required value={formData.user_email} onChange={handleInputChange} />
              </div>

              <div>
                <select 
                  name="subject" 
                  value={formData.subject}
                  onChange={handleInputChange}
                  required
                  className="w-full px-4 py-3 rounded-lg bg-bg-tertiary border border-border-color text-text-primary font-mono text-sm focus:border-neon-cyan focus:ring-neon-cyan/50"
                >
                  <option value="" disabled>Select a subject...</option>
                  {SUBJECT_OPTIONS.map(opt => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
              </div>

              <div>
                <textarea
                  name="message"
                  placeholder="Your message..."
                  rows="6"
                  maxLength={MAX_MESSAGE_LENGTH}
                  required
                  value={formData.message}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 rounded-lg bg-bg-tertiary border border-border-color text-text-primary font-mono text-sm focus:border-neon-cyan focus:ring-neon-cyan/50"
                ></textarea>
              </div>

              <div className="flex items-center justify-end">
                <motion.button
                  type="submit"
                  disabled={isSubmitting}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-neon-cyan text-bg-primary font-bold hover:bg-neon-cyan/80 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? <Loader className="animate-spin" size={20} /> : <Send size={18} />}
                  {isSubmitting ? 'Sending...' : 'Send Message'}
                </motion.button>
              </div>
            </form>
          </GlassCard>
        </div>
      </div>
    </motion.div>
  )
}

export default Contact
