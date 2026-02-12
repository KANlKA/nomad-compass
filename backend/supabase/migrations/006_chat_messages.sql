-- ============================================
-- CHAT & MESSAGING
-- ============================================

-- ============================================
-- CONVERSATIONS
-- ============================================
CREATE TABLE public.conversations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  
  -- Participants (always 2 for direct messages)
  user1_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  user2_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  
  -- Related match (if from matching)
  match_id UUID REFERENCES public.matches(id) ON DELETE SET NULL,
  
  -- Last message info
  last_message_text TEXT,
  last_message_at TIMESTAMPTZ,
  last_message_sender_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  
  -- Unread counts
  user1_unread_count INTEGER DEFAULT 0,
  user2_unread_count INTEGER DEFAULT 0,
  
  -- Status
  is_active BOOLEAN DEFAULT TRUE,
  archived_by_user1 BOOLEAN DEFAULT FALSE,
  archived_by_user2 BOOLEAN DEFAULT FALSE,
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  
  -- Ensure unique conversation pair
  CONSTRAINT unique_conversation_pair UNIQUE (
    LEAST(user1_id, user2_id), 
    GREATEST(user1_id, user2_id)
  ),
  
  CONSTRAINT no_self_conversation CHECK (user1_id != user2_id)
);

CREATE INDEX idx_conversations_user1 ON public.conversations(user1_id);
CREATE INDEX idx_conversations_user2 ON public.conversations(user2_id);
CREATE INDEX idx_conversations_match ON public.conversations(match_id);
CREATE INDEX idx_conversations_last_message ON public.conversations(last_message_at DESC);

CREATE TRIGGER update_conversations_updated_at
  BEFORE UPDATE ON public.conversations
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- MESSAGES
-- ============================================
CREATE TABLE public.messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  conversation_id UUID REFERENCES public.conversations(id) ON DELETE CASCADE NOT NULL,
  sender_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  
  -- Message content
  message_text TEXT,
  message_type TEXT DEFAULT 'text', -- "text", "image", "location", "activity_invite"
  
  -- Media attachments
  image_url TEXT,
  location GEOGRAPHY(POINT, 4326),
  location_name TEXT,
  
  -- References (for activity invites, etc.)
  referenced_activity_id UUID REFERENCES public.activities(id) ON DELETE SET NULL,
  referenced_request_id UUID REFERENCES public.service_requests(id) ON DELETE SET NULL,
  
  -- Read status
  is_read BOOLEAN DEFAULT FALSE,
  read_at TIMESTAMPTZ,
  
  -- Safety check
  flagged_by_ai BOOLEAN DEFAULT FALSE,
  flagged_reason TEXT,
  
  -- Deletion
  is_deleted BOOLEAN DEFAULT FALSE,
  deleted_at TIMESTAMPTZ,
  deleted_by UUID REFERENCES public.users(id) ON DELETE SET NULL,
  
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_messages_conversation ON public.messages(conversation_id);
CREATE INDEX idx_messages_sender ON public.messages(sender_id);
CREATE INDEX idx_messages_created_at ON public.messages(created_at DESC);
CREATE INDEX idx_messages_unread ON public.messages(is_read) WHERE is_read = FALSE;

-- ============================================
-- MESSAGE REACTIONS (emoji reactions)
-- ============================================
CREATE TABLE public.message_reactions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  message_id UUID REFERENCES public.messages(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  
  emoji TEXT NOT NULL, -- "👍", "❤️", "😂", etc.
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  
  UNIQUE(message_id, user_id, emoji)
);

CREATE INDEX idx_message_reactions_message ON public.message_reactions(message_id);
CREATE INDEX idx_message_reactions_user ON public.message_reactions(user_id);

COMMENT ON TABLE public.conversations IS 'Direct message conversations between users';
COMMENT ON TABLE public.messages IS 'Individual chat messages';
COMMENT ON TABLE public.message_reactions IS 'Emoji reactions to messages';