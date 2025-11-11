'use client';

import React, { useState } from 'react';
import './Home.css';

const Home = () => {
  const [activeVideo, setActiveVideo] = useState(0);

  const videos = [
    {
      id: 1,
      title: 'جولة داخل المطعم',
      description: 'اكتشف أجواءنا الفاخرة وتصميمنا العصري',
      category: 'جولة'
    },
    {
      id: 2,
      title: 'وراء الكواليس',
      description: 'شاهد دقة إعداد وجباتنا مع أفضل الشيفات',
      category: 'مطبخ'
    },
    {
      id: 3,
      title: 'تقييمات العملاء',
      description: 'انطباعات حقيقية من تجارب عملائنا',
      category: 'تقييمات'
    },
    {
      id: 4,
      title: 'أمسيات خاصة',
      description: 'أجواء المناسبات والحفلات الحصرية',
      category: 'مناسبات'
    },
  ];

  const features = [
    { icon: '⭐', title: 'جودة عالية', desc: 'أفضل المكونات الطازجة' },
    { icon: '👨‍🍳', title: 'شيفات محترفون', desc: 'خبرة عالمية في الطهي' },
    { icon: '🎨', title: 'تصميم راقي', desc: 'ديكور فاخر وأجواء مميزة' },
    { icon: '🚚', title: 'توصيل سريع', desc: 'خدمة توصيل لجميع المناطق' },
  ];

  return (
    <div className="home-container">
      {/* Hero Section */}
      <div className="hero-section">
        <div className="hero-content">
          <div className="hero-text">
            <h1 className="hero-title">
              <span className="title-accent">Dummy</span>
              <br />
              Dough
            </h1>
            <p className="hero-subtitle">
              حيث تلتقي النكهات <span className="highlight">الراقية</span> مع 
              الأجواء <span className="highlight">الاستثنائية</span>
            </p>
            <div className="hero-buttons">
              <button className="cta-button">
                🍽️ احجز طاولتك
              </button>
              <button className="secondary-cta-button">
                📞 01274386870
              </button>
            </div>
          </div>
          <div className="hero-visual">
            <div className="video-hero-placeholder">
              <div className="play-button-hero">▶</div>
              <p className="video-hero-text">جولة في عالم النكهات</p>
            </div>
          </div>
        </div>
      </div>

      {/* Video Section */}
      <div className="video-section">
        <div className="section-header">
          <h2 className="section-title">اكتشف عالمنا</h2>
          <p className="section-subtitle">شاهد قصتنا من خلال فيديوهاتنا</p>
        </div>

        <div className="video-layout">
          {/* Main Video */}
          <div className="main-video-container">
            <div className="video-player">
              <div className="video-placeholder">
                <div className="play-button">▶</div>
                <div className="video-overlay">
                  <span className="video-category">{videos[activeVideo].category}</span>
                </div>
              </div>
            </div>
            <div className="video-details">
              <h3 className="video-main-title">{videos[activeVideo].title}</h3>
              <p className="video-main-desc">{videos[activeVideo].description}</p>
            </div>
          </div>

          {/* Video Thumbnails */}
          <div className="thumbnails-sidebar">
            {videos.map((video, index) => (
              <div
                key={video.id}
                className={`thumbnail-card ${activeVideo === index ? 'active-thumbnail-card' : ''}`}
                onClick={() => setActiveVideo(index)}
              >
                <div className="thumbnail-header">
                  <span className="thumbnail-category">{video.category}</span>
                  <div className="thumbnail-indicator">
                    {activeVideo === index && <div className="active-dot"></div>}
                  </div>
                </div>
                <h4 className="thumbnail-title">{video.title}</h4>
                <p className="thumbnail-desc">{video.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="features-section">
        <div className="section-header">
          <h2 className="section-title">لماذا نحن الأفضل؟</h2>
          <p className="section-subtitle">تميزنا في كل التفاصيل</p>
        </div>
        <div className="features-grid">
          {features.map((feature, index) => (
            <div key={index} className="feature-card">
              <div className="feature-icon">{feature.icon}</div>
              <h3 className="feature-title">{feature.title}</h3>
              <p className="feature-desc">{feature.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* CTA Section */}
      <div className="cta-section">
        <div className="cta-content">
          <h2 className="cta-title">جاهز لتجربة لا تُنسى؟</h2>
          <p className="cta-text">
            احجز طاولتك الآن واستمتع بأجمل الأوقات مع أطباقنا المميزة
          </p>
          <div className="cta-buttons">
            <button className="cta-button-large">
              🍽️ احجز الآن
            </button>
            <button className="secondary-cta-button-large">
              📞 01274386870
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;