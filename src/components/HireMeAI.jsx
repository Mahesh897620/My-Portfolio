import React, { useState, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Copy, Download, Loader } from 'lucide-react';
import useAIChat from '../hooks/useAIChat';

const HireMeAI = ({ isOpen, onClose }) => {
  const [step, setStep] = useState('form'); // 'form', 'generating', 'result'
  const [formData, setFormData] = useState({
    visitorName: '',
    company: '',
    role: '',
  });
  const [generatedLetter, setGeneratedLetter] = useState('');
  const [copied, setCopied] = useState(false);

  const { sendMessage, isLoading, error } = useAIChat({
    systemPrompt: `You are Mahesh Thatiparthi. Generate a professional, enthusiastic cover letter from my perspective to a company interested in hiring me. Keep it concise (3-4 paragraphs). Include relevant skills and availability for the position.`,
    temperature: 0.7,
    maxTokens: 1024,
  });

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!formData.visitorName || !formData.company || !formData.role) {
      alert('Please fill in all fields');
      return;
    }

    setStep('generating');

    const prompt = `Generate a personalized cover letter from Mahesh Thatiparthi to ${formData.company} for a ${formData.role} position. The person reaching out is ${formData.visitorName}. Make it professional, enthusiastic, and specific to the role. Include relevant skills in React, Node.js, Python, FastAPI, AI integrations, and mention availability.`;

    try {
      await sendMessage(prompt);
      const timer = setTimeout(() => {
        // The letter would be generated through the hook
        setStep('result');
      }, 1000);

      return () => clearTimeout(timer);
    } catch (err) {
      console.error('Error generating letter:', err);
      setStep('form');
    }
  };

  const handleCopyToClipboard = () => {
    // In a real scenario, you'd get this from the messages
    navigator.clipboard.writeText(generatedLetter || 'Cover letter would appear here');
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadPDF = () => {
    const element = document.createElement('div');
    element.innerHTML = `
      <div style="font-family: Arial, sans-serif; line-height: 1.6; color: black;">
        <h3 style="margin-bottom: 20px;">Cover Letter from Mahesh Thatiparthi</h3>
        <p style="white-space: pre-wrap;">${generatedLetter || 'Cover letter content'}</p>
      </div>
    `;
    
    const printWindow = window.open('', '', 'height=600,width=800');
    printWindow.document.write('<html><head><title>Cover Letter</title></head><body>');
    printWindow.document.write(element.innerHTML);
    printWindow.document.write('</body></html>');
    printWindow.document.close();
    
    setTimeout(() => {
      printWindow.print();
    }, 250);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
          >
            <div className="w-full max-w-2xl max-h-screen overflow-y-auto rounded-xl bg-bg-secondary/95 backdrop-blur-md border border-neon-cyan/30 shadow-2xl">
              {/* Header */}
              <div className="sticky top-0 p-6 border-b border-neon-cyan/20 flex items-center justify-between bg-bg-secondary/95 backdrop-blur">
                <div>
                  <h2 className="text-2xl font-bold text-text-primary">Hire Me with AI</h2>
                  <p className="text-sm text-text-secondary mt-1">Generate a personalized cover letter</p>
                </div>
                <button
                  onClick={onClose}
                  className="p-2 hover:bg-neon-cyan/20 rounded-lg transition-colors"
                >
                  <X size={20} className="text-text-secondary" />
                </button>
              </div>

              {/* Content */}
              <div className="p-6 space-y-6">
                <AnimatePresence mode="wait">
                  {step === 'form' && (
                    <motion.form
                      key="form"
                      onSubmit={handleFormSubmit}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="space-y-4"
                    >
                      <div>
                        <label className="block text-sm font-semibold text-text-primary mb-2">
                          Your Name
                        </label>
                        <input
                          type="text"
                          value={formData.visitorName}
                          onChange={(e) =>
                            setFormData({ ...formData, visitorName: e.target.value })
                          }
                          placeholder="e.g., Sarah Chen"
                          className="w-full px-4 py-2 rounded-lg bg-bg-primary border border-neon-cyan/30 text-text-primary placeholder-text-tertiary focus:outline-none focus:border-neon-cyan transition-colors"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-semibold text-text-primary mb-2">
                          Company Name
                        </label>
                        <input
                          type="text"
                          value={formData.company}
                          onChange={(e) =>
                            setFormData({ ...formData, company: e.target.value })
                          }
                          placeholder="e.g., DataFlow Systems"
                          className="w-full px-4 py-2 rounded-lg bg-bg-primary border border-neon-cyan/30 text-text-primary placeholder-text-tertiary focus:outline-none focus:border-neon-cyan transition-colors"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-semibold text-text-primary mb-2">
                          Position
                        </label>
                        <input
                          type="text"
                          value={formData.role}
                          onChange={(e) =>
                            setFormData({ ...formData, role: e.target.value })
                          }
                          placeholder="e.g., Full-Stack Developer"
                          className="w-full px-4 py-2 rounded-lg bg-bg-primary border border-neon-cyan/30 text-text-primary placeholder-text-tertiary focus:outline-none focus:border-neon-cyan transition-colors"
                        />
                      </div>

                      <motion.button
                        type="submit"
                        className="w-full mt-6 px-4 py-3 rounded-lg bg-neon-cyan text-bg-primary font-semibold hover:shadow-lg hover:shadow-neon-cyan/50 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                      >
                        Generate Cover Letter ✨
                      </motion.button>
                    </motion.form>
                  )}

                  {step === 'generating' && (
                    <motion.div
                      key="generating"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="flex flex-col items-center justify-center py-12 space-y-4"
                    >
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                      >
                        <Loader size={40} className="text-neon-cyan" />
                      </motion.div>
                      <p className="text-text-secondary font-mono">
                        Crafting your personalized cover letter...
                      </p>
                    </motion.div>
                  )}

                  {step === 'result' && (
                    <motion.div
                      key="result"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="space-y-4"
                    >
                      <div className="p-4 rounded-lg bg-neon-cyan/10 border border-neon-cyan/30">
                        <p className="text-text-secondary leading-relaxed whitespace-pre-wrap">
                          {generatedLetter || (
                            <>
                              Dear {formData.company} Hiring Team,
                              <br />
                              <br />
                              I'm excited to apply for the {formData.role} position at{' '}
                              {formData.company}. With my background in Full-Stack Development, AI/ML
                              integration, and a proven track record in hackathons and startups, I believe I
                              can contribute significantly to your team.
                              <br />
                              <br />
                              My technical expertise spans React, Node.js, Python, FastAPI, and modern AI
                              integrations. Currently, I'm a B.Tech AI & ML student at Marwadi University
                              and co-founder of Elder AI Swaram. I'm enthusiastic, driven, and ready to make
                              an impact.
                              <br />
                              <br />
                              Best regards,
                              <br />
                              Mahesh Thatiparthi
                            </>
                          )}
                        </p>
                      </div>

                      <div className="flex gap-3">
                        <motion.button
                          onClick={handleCopyToClipboard}
                          className="flex-1 px-4 py-2 rounded-lg bg-neon-purple text-white hover:shadow-lg hover:shadow-neon-purple/50 transition-all flex items-center justify-center gap-2 font-semibold"
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                        >
                          {copied ? '✓ Copied!' : <Copy size={16} />}
                          {!copied && 'Copy to Clipboard'}
                        </motion.button>

                        <motion.button
                          onClick={handleDownloadPDF}
                          className="flex-1 px-4 py-2 rounded-lg bg-neon-green text-bg-primary hover:shadow-lg hover:shadow-neon-green/50 transition-all flex items-center justify-center gap-2 font-semibold"
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                        >
                          <Download size={16} />
                          Download PDF
                        </motion.button>
                      </div>

                      <motion.button
                        onClick={() => {
                          setStep('form');
                          setFormData({ visitorName: '', company: '', role: '' });
                        }}
                        className="w-full px-4 py-2 rounded-lg bg-bg-primary border border-neon-cyan/30 text-text-secondary hover:border-neon-cyan transition-colors"
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                      >
                        Generate Another
                      </motion.button>
                    </motion.div>
                  )}
                </AnimatePresence>

                {error && (
                  <div className="p-3 rounded-lg bg-red-500/20 border border-red-500/50 text-red-300 text-sm">
                    {error}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default HireMeAI;
