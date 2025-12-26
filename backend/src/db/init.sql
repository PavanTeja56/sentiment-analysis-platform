-- social_media_posts
CREATE TABLE IF NOT EXISTS social_media_posts (
  id SERIAL PRIMARY KEY,
  post_id VARCHAR(64) UNIQUE NOT NULL,
  source VARCHAR(32) NOT NULL,
  content TEXT NOT NULL,
  author VARCHAR(64) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL,
  ingested_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- sentiment_analysis
CREATE TABLE IF NOT EXISTS sentiment_analysis (
  id SERIAL PRIMARY KEY,
  post_id VARCHAR(64) NOT NULL REFERENCES social_media_posts(post_id) ON DELETE CASCADE,
  model_name VARCHAR(128) NOT NULL,
  sentiment_label VARCHAR(16) NOT NULL,  -- 'positive' | 'negative' | 'neutral'
  confidence_score REAL NOT NULL CHECK (confidence_score >= 0.0 AND confidence_score <= 1.0),
  emotion VARCHAR(16),                   -- 'joy' | 'anger' | ...
  analyzed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- sentiment_alerts
CREATE TABLE IF NOT EXISTS sentiment_alerts (
  id SERIAL PRIMARY KEY,
  alert_type VARCHAR(64) NOT NULL,
  threshold_value REAL NOT NULL,
  actual_value REAL NOT NULL,
  window_start TIMESTAMPTZ NOT NULL,
  window_end TIMESTAMPTZ NOT NULL,
  post_count INTEGER NOT NULL,
  triggered_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  details JSONB
);

CREATE INDEX IF NOT EXISTS idx_posts_created_at ON social_media_posts(created_at);
CREATE INDEX IF NOT EXISTS idx_analysis_post_id ON sentiment_analysis(post_id);
CREATE INDEX IF NOT EXISTS idx_alerts_window ON sentiment_alerts(window_start, window_end);
