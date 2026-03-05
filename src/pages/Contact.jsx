import { useState, useRef } from 'react'
import emailjs from '@emailjs/browser'
import toast from 'react-hot-toast'
import { personalInfo } from '../constants/data'
import { trackContactSubmit } from '../lib/analytics'
import {
  FaEnvelope, FaPhone, FaMapMarkerAlt, FaLinkedin, FaGithub,
  FaPaperPlane, FaCheck,
} from 'react-icons/fa'
import { HeadingReveal, FadeUp, StaggerList, StaggerItem, SlideIn } from '../components/Animate'

// ── Contact info cards data ────────────────────────────────────────────────────
const contactCards = [
  {
    icon: FaEnvelope,
    label: 'Email',
    value: personalInfo.email,
    href: `mailto:${personalInfo.email}`,
    color: 'from-blue-500 to-cyan-500',
    bg: 'bg-blue-50 dark:bg-blue-900/20',
    border: 'border-blue-200 dark:border-blue-700/50',
  },
  {
    icon: FaPhone,
    label: 'Phone',
    value: personalInfo.phone,
    href: `tel:${personalInfo.phone}`,
    color: 'from-emerald-500 to-teal-500',
    bg: 'bg-emerald-50 dark:bg-emerald-900/20',
    border: 'border-emerald-200 dark:border-emerald-700/50',
  },
  {
    icon: FaMapMarkerAlt,
    label: 'Location',
    value: personalInfo.location,
    href: null,
    color: 'from-orange-500 to-yellow-500',
    bg: 'bg-orange-50 dark:bg-orange-900/20',
    border: 'border-orange-200 dark:border-orange-700/50',
  },
  {
    icon: FaLinkedin,
    label: 'LinkedIn',
    value: 'mahesh-thatiparthi-8a9428315',
    href: personalInfo.social.linkedin,
    color: 'from-sky-500 to-blue-600',
    bg: 'bg-sky-50 dark:bg-sky-900/20',
    border: 'border-sky-200 dark:border-sky-700/50',
  },
  {
    icon: FaGithub,
    label: 'GitHub',
    value: 'Mahesh897620',
    href: personalInfo.social.github,
    color: 'from-slate-600 to-slate-800',
    bg: 'bg-slate-100 dark:bg-slate-800/40',
    border: 'border-slate-200 dark:border-slate-700/50',
  },
]

// ── Field config ───────────────────────────────────────────────────────────────
const FIELDS = [
  { name: 'from_name',  label: 'Full Name',     type: 'text',  placeholder: 'Jane Smith',           required: true  },
  { name: 'from_email', label: 'Email Address', type: 'email', placeholder: 'jane@example.com',     required: true  },
  { name: 'subject',    label: 'Subject',       type: 'text',  placeholder: "What's this about?",   required: true  },
]

// ── Validation ─────────────────────────────────────────────────────────────────
function validate({ from_name, from_email, subject, message }) {
  const errors = {}
  if (!from_name.trim())            errors.from_name  = 'Name is required.'
  if (!from_email.trim())           errors.from_email = 'Email is required.'
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(from_email))
                                    errors.from_email = 'Enter a valid email address.'
  if (!subject.trim())              errors.subject    = 'Subject is required.'
  if (!message.trim())              errors.message    = 'Message is required.'
  else if (message.trim().length < 20)
                                    errors.message    = 'Message must be at least 20 characters.'
  return errors
}

// ── Contact info card ──────────────────────────────────────────────────────────
function ContactCard({ icon: Icon, label, value, href, color, bg, border }) {
  const inner = (
    <div className={`flex items-center gap-4 p-4 rounded-2xl border
                     ${bg} ${border}
                     hover:shadow-md hover:-translate-y-0.5
                     transition-all duration-200 group cursor-pointer`}>
      <div className={`flex-shrink-0 w-11 h-11 rounded-xl bg-gradient-to-br ${color}
                       flex items-center justify-center shadow-sm
                       group-hover:scale-110 transition-transform duration-200`}>
        <Icon size={17} className="text-white" />
      </div>
      <div className="min-w-0">
        <p className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">{label}</p>
        <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 truncate mt-0.5">{value}</p>
      </div>
    </div>
  )

  return href ? (
    <a href={href} target={href.startsWith('http') ? '_blank' : undefined}
       rel="noopener noreferrer">
      {inner}
    </a>
  ) : (
    <div>{inner}</div>
  )
}

// ── Form field ─────────────────────────────────────────────────────────────────
function Field({ label, name, type = 'text', placeholder, value, onChange, error, touched }) {
  const invalid = touched && error
  return (
    <div>
      <label htmlFor={name} className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
        {label} <span className="text-red-500">*</span>
      </label>
      <input
        id={name}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        autoComplete={name === 'from_email' ? 'email' : name === 'from_name' ? 'name' : 'off'}
        className={`w-full px-4 py-3 rounded-xl text-sm
                    bg-slate-50 dark:bg-slate-800/60
                    text-slate-900 dark:text-slate-100
                    placeholder:text-slate-400 dark:placeholder:text-slate-500
                    border transition-all duration-200 outline-none
                    focus:ring-2 focus:ring-primary-400/30 dark:focus:ring-primary-500/30
                    ${invalid
                      ? 'border-red-400 dark:border-red-500 focus:border-red-400'
                      : 'border-slate-200 dark:border-slate-700/60 focus:border-primary-400 dark:focus:border-primary-500'
                    }`}
      />
      {invalid && (
        <p className="mt-1 text-xs text-red-500 dark:text-red-400 flex items-center gap-1">
          <span className="w-1 h-1 rounded-full bg-red-500 inline-block" />{error}
        </p>
      )}
    </div>
  )
}

// ── Main section ───────────────────────────────────────────────────────────────
const EMPTY = { from_name: '', from_email: '', subject: '', message: '' }

export default function Contact() {
  const [form,    setForm]    = useState(EMPTY)
  const [errors,  setErrors]  = useState({})
  const [touched, setTouched] = useState({})
  const [sending, setSending] = useState(false)
  const [sent,    setSent]    = useState(false)
  const formRef               = useRef(null)

  function handleChange(e) {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
    if (touched[name]) {
      const errs = validate({ ...form, [name]: value })
      setErrors((prev) => ({ ...prev, [name]: errs[name] }))
    }
  }

  function handleBlur(e) {
    const { name } = e.target
    setTouched((prev) => ({ ...prev, [name]: true }))
    const errs = validate(form)
    setErrors((prev) => ({ ...prev, [name]: errs[name] }))
  }

  async function handleSubmit(e) {
    e.preventDefault()

    // Mark all touched & validate
    const allTouched = Object.fromEntries(Object.keys(EMPTY).map((k) => [k, true]))
    setTouched(allTouched)
    const errs = validate(form)
    setErrors(errs)
    if (Object.keys(errs).length) return

    const serviceId  = import.meta.env.VITE_EMAILJS_SERVICE_ID
    const templateId = import.meta.env.VITE_EMAILJS_TEMPLATE_ID
    const publicKey  = import.meta.env.VITE_EMAILJS_PUBLIC_KEY

    if (!serviceId || !templateId || !publicKey ||
        serviceId === 'your_service_id') {
      toast.error('EmailJS is not configured yet. Add your keys to .env')
      return
    }

    setSending(true)
    try {
      await emailjs.sendForm(serviceId, templateId, formRef.current, publicKey)
      setSent(true)
      trackContactSubmit('success')
      setForm(EMPTY)
      setTouched({})
      setErrors({})
      toast.success("Message sent! I'll get back to you soon 🎉", { duration: 5000 })
    } catch {
      toast.error('Failed to send message. Please try again or email me directly.')
    } finally {
      setSending(false)
    }
  }

  return (
    <section className="relative min-h-screen pt-28 pb-24 bg-white dark:bg-slate-950 overflow-hidden">

      {/* Decorative blobs */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary-300/10 dark:bg-primary-500/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-80 h-80 bg-accent/10 dark:bg-accent/5 rounded-full blur-3xl pointer-events-none" />

      <div className="relative max-w-6xl mx-auto px-4 sm:px-6">

        {/* ── Heading ── */}
        <HeadingReveal className="text-center mb-16">
          <p className="section-subheading">Don't be a stranger</p>
          <h2 className="section-heading">
            Get In <span className="text-gradient">Touch</span>
          </h2>
          <div className="mx-auto mt-4 h-1 w-16 rounded-full bg-gradient-to-r from-primary-500 to-accent" />
        </HeadingReveal>

        {/* ── Two-column layout ── */}
        <div className="grid md:grid-cols-[5fr_7fr] gap-10 lg:gap-14 items-start">

          {/* ── LEFT: contact info ── */}
          <div className="space-y-4">
            <FadeUp className="mb-6">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">
                Let's work together
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                I'm currently open to full-time roles, freelance projects, and
                open-source collaboration. Whether you have a project in mind or
                just want to say hi — my inbox is always open!
              </p>
            </FadeUp>

            <StaggerList className="space-y-4">
              {contactCards.map((card) => (
                <StaggerItem key={card.label}>
                  <ContactCard {...card} />
                </StaggerItem>
              ))}
            </StaggerList>

            {/* Availability badge */}
            <FadeUp delay={0.3} className="mt-6 inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl
                             bg-emerald-50 dark:bg-emerald-900/20
                             border border-emerald-200 dark:border-emerald-700/50">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
              </span>
              <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                Available for new opportunities
              </span>
            </FadeUp>
          </div>

          {/* ── RIGHT: contact form ── */}
          <SlideIn direction="right">
          <div>
            <div className="bg-white dark:bg-slate-900/80 rounded-2xl border
                            border-slate-200 dark:border-slate-700/60
                            shadow-xl shadow-slate-200/60 dark:shadow-black/30 p-6 sm:p-8">

              {sent ? (
                /* ── Success state ── */
                <div className="flex flex-col items-center justify-center py-10 text-center gap-4">
                  <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-900/40
                                  flex items-center justify-center">
                    <FaCheck size={26} className="text-emerald-500" />
                  </div>
                  <div>
                    <p className="text-lg font-bold text-slate-900 dark:text-white">Message Sent!</p>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                      Thanks for reaching out. I'll reply within 24 hours.
                    </p>
                  </div>
                  <button
                    onClick={() => setSent(false)}
                    className="mt-2 text-sm text-primary-500 hover:text-primary-600 font-semibold
                               underline underline-offset-2 transition-colors"
                  >
                    Send another message
                  </button>
                </div>
              ) : (
                /* ── Form ── */
                <form ref={formRef} onSubmit={handleSubmit} noValidate className="space-y-5">
                  <input type="hidden" name="reply_to" value={form.from_email} />

                  {/* Single-line fields */}
                  {FIELDS.map((f) => (
                    <Field
                      key={f.name}
                      {...f}
                      value={form[f.name]}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      error={errors[f.name]}
                      touched={touched[f.name]}
                    />
                  ))}

                  {/* Message textarea */}
                  <div>
                    <label htmlFor="message"
                           className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                      Message <span className="text-red-500">*</span>
                    </label>
                    <textarea
                      id="message"
                      name="message"
                      rows={5}
                      value={form.message}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      placeholder="Tell me about your project, idea, or just say hi…"
                      className={`w-full px-4 py-3 rounded-xl text-sm resize-none
                                  bg-slate-50 dark:bg-slate-800/60
                                  text-slate-900 dark:text-slate-100
                                  placeholder:text-slate-400 dark:placeholder:text-slate-500
                                  border transition-all duration-200 outline-none
                                  focus:ring-2 focus:ring-primary-400/30 dark:focus:ring-primary-500/30
                                  ${touched.message && errors.message
                                    ? 'border-red-400 dark:border-red-500 focus:border-red-400'
                                    : 'border-slate-200 dark:border-slate-700/60 focus:border-primary-400 dark:focus:border-primary-500'
                                  }`}
                    />
                    <div className="flex items-center justify-between mt-1">
                      {touched.message && errors.message ? (
                        <p className="text-xs text-red-500 dark:text-red-400 flex items-center gap-1">
                          <span className="w-1 h-1 rounded-full bg-red-500 inline-block" />
                          {errors.message}
                        </p>
                      ) : <span />}
                      <span className={`text-xs font-mono ${
                        form.message.length < 20
                          ? 'text-slate-400'
                          : 'text-emerald-500'
                      }`}>
                        {form.message.length} / 20 min
                      </span>
                    </div>
                  </div>

                  {/* Submit */}
                  <button
                    type="submit"
                    disabled={sending}
                    className="w-full inline-flex items-center justify-center gap-2
                               py-3.5 px-6 rounded-xl text-sm font-bold text-white
                               bg-primary-500 hover:bg-primary-600
                               disabled:opacity-60 disabled:cursor-not-allowed
                               shadow-lg shadow-primary-500/25 hover:shadow-primary-500/40
                               active:scale-[0.98] transition-all duration-200"
                  >
                    {sending ? (
                      <>
                        <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                        Sending…
                      </>
                    ) : (
                      <>
                        <FaPaperPlane size={13} />
                        Send Message
                      </>
                    )}
                  </button>

                  <p className="text-center text-xs text-slate-400 dark:text-slate-500">
                    Your message is sent directly to my inbox via{' '}
                    <a href="https://emailjs.com" target="_blank" rel="noopener noreferrer"
                       className="text-primary-500 hover:underline">EmailJS</a>.
                    No spam, ever.
                  </p>
                </form>
              )}
            </div>
          </div>
          </SlideIn>

        </div>
      </div>
    </section>
  )
}
