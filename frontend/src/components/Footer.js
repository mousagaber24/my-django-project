'use client';

import React from 'react';
import { FaInstagram, FaFacebookF, FaTiktok, FaPhone, FaMapMarkerAlt, FaClock } from 'react-icons/fa';
import './Footer.css';

const socialLinks = [
  { name: 'تيك توك', url: 'https://www.tiktok.com/@dummy.dough', icon: <FaTiktok />, color: '#000000' },
  { name: 'انستجرام', url: 'https://www.instagram.com/dummydough.eg', icon: <FaInstagram />, color: '#E1306C' },
  { name: 'فيسبوك', url: 'https://www.facebook.com/dummydough', icon: <FaFacebookF />, color: '#1877F2' },
];

export default function Footer({ accessibility }) {
  const handleSpeak = (text) => {
    if (accessibility) {
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'ar-EG';
      utter.volume = 1;
      utter.rate = 1;
      utter.pitch = 1.2;
      speechSynthesis.cancel();
      speechSynthesis.speak(utter);
    }
  };

  return (
    <footer className="footer">
      {/* Main Footer Content */}
      <div className="footer-content">
        {/* Top Section - Contact Info */}
        <div className="footer-top">
          {/* Brand Info */}
          <div className="footer-brand">
            <div className="brand-container">
              <div className="brand-logo">
                <span className="brand-icon">🍽️</span>
              </div>
              <div>
                <h3 className="brand-title">Dummy Dough</h3>
                <p className="brand-subtitle">المذاق الأصيل</p>
              </div>
            </div>
            <p className="brand-description">
              نقدم لكم أفضل المأكولات الشرقية والغربية بأجود المكونات وأطيب النكهات. تجربة طعام لا تُنسى تنتظركم.
            </p>
          </div>

          {/* Contact Information */}
          <div className="footer-section">
            <h4 className="section-title">معلومات التواصل</h4>
            <div className="contact-info">
              <div className="contact-item">
                <div className="contact-text">
                  <p className="contact-main">+20 123 456 7890</p>
                  <p className="contact-label">الهاتف</p>
                </div>
                <div className="contact-icon">
                  <FaPhone />
                </div>
              </div>

              <div className="contact-item">
                <div className="contact-text">
                  <p className="contact-main">برج العرب، الإسكندرية</p>
                  <p className="contact-label">العنوان</p>
                </div>
                <div className="contact-icon">
                  <FaMapMarkerAlt />
                </div>
              </div>

              <div className="contact-item">
                <div className="contact-text">
                  <p className="contact-main">١٢ ظهراً - ١٢ مساءً</p>
                  <p className="contact-label">أوقات العمل</p>
                </div>
                <div className="contact-icon">
                  <FaClock />
                </div>
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div className="footer-section">
            <h4 className="section-title">روابط سريعة</h4>
            <div className="quick-links">
              {['الرئيسية', 'العروض', 'الشرقي', 'الغربي', 'الإضافات', 'السلة'].map((link) => (
                <a
                  key={link}
                  href="#"
                  className="quick-link"
                  onMouseOver={() => handleSpeak(link)}
                  onFocus={() => handleSpeak(link)}
                >
                  {link}
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Social Media Section */}
        <div className="social-section">
          <h4 className="social-title">تابعونا على وسائل التواصل</h4>
          <div className="social-links">
            {socialLinks.map((social) => (
              <a
                key={social.name}
                href={social.url}
                target="_blank"
                rel="noopener noreferrer"
                className="social-link"
                style={{ backgroundColor: social.color }}
                onMouseEnter={() => handleSpeak(social.name)}
                onFocus={() => handleSpeak(social.name)}
              >
                {social.icon}
                <span className="social-name">{social.name}</span>
              </a>
            ))}
          </div>
        </div>

        {/* Bottom Section */}
        <div className="footer-bottom">
          <div className="copyright">
            © 2025 DummyDough. جميع الحقوق محفوظة.
          </div>
          
          <div className="policy-links">
            {['شروط الخدمة', 'سياسة الخصوصية', 'سياسة الاستبدال والاسترجاع'].map((link) => (
              <a
                key={link}
                href="#"
                className="policy-link"
                onMouseOver={() => handleSpeak(link)}
                onFocus={() => handleSpeak(link)}
              >
                {link}
              </a>
            ))}
          </div>
        </div>
      </div>

      {/* Decorative Elements */}
      <div className="footer-decoration"></div>
    </footer>
  );
}