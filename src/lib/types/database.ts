/**
 * Supabase 스키마 타입.
 * 실제 프로젝트에서는 `supabase gen types typescript --project-id <id> > src/lib/types/database.ts`
 * 로 자동 생성한다. 아래는 supabase/schema.sql 과 동기화한 수동 정의.
 */

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Tier = "S" | "A" | "B" | "C" | "Z";
export type CommunityCategory = "riftbound" | "report" | "deck-guide" | "tournament" | "recruit";
export type TradingCategory = "sell" | "buy" | "trade";
export type TradeStatus = "open" | "reserved" | "closed";
export type TournamentStatus = "upcoming" | "ongoing" | "finished";
export type TournamentCategory = "official" | "shop" | "community";
export type ReportStatus = "draft" | "published";
export type MarketListingType = "sell" | "buy";
export type MarketCardLanguage = "ko" | "en" | "other";
export type MarketCondition = "M" | "NM" | "LP" | "MP" | "HP";
export type MarketTradeMethod = "both" | "shipping" | "direct";
export type MarketListingStatus = "active" | "reserved" | "sold" | "hidden";
export type MarketGrade =
  | "PSA 10"
  | "PSA 9"
  | "PSA 8"
  | "BGS 10"
  | "BGS 9.5"
  | "BGS 9"
  | "CGC 10"
  | "CGC 9.5"
  | "SGC 10"
  | "SGC 9.5";
export type MarketGeneralReportCategory = "fraud" | "fake" | "impersonation" | "other";
export type CommunityDeckStatus = "active" | "hidden";

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          username: string;
          avatar_url: string | null;
          bio: string | null;
          role: "user" | "editor" | "admin" | "store";
          onboarded: boolean;
          notifications_seen_at: string;
          created_at: string;
        };
        Insert: {
          id: string;
          username: string;
          avatar_url?: string | null;
          bio?: string | null;
          role?: "user" | "editor" | "admin" | "store";
          onboarded?: boolean;
          notifications_seen_at?: string;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["profiles"]["Insert"]>;
        Relationships: [];
      };
      reports: {
        Row: {
          id: string;
          slug: string;
          title: string;
          excerpt: string | null;
          body: string;
          cover_image_url: string | null;
          tag: string | null;
          status: ReportStatus;
          author_id: string | null;
          published_at: string | null;
          view_count: number;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["reports"]["Row"], "id" | "view_count" | "created_at" | "updated_at"> & {
          id?: string;
          view_count?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["reports"]["Insert"]>;
        Relationships: [];
      };
      cards: {
        Row: {
          id: string;
          code: string;
          name: string;
          name_en: string | null;
          set_code: string;
          rarity: string;
          domains: string[];
          type: string;
          subtypes: string[];
          cost: number | null;
          might: number | null;
          text: string | null;
          flavor: string | null;
          image_url: string | null;
          artist: string | null;
          created_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["cards"]["Row"], "id" | "created_at"> & {
          id?: string;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["cards"]["Insert"]>;
        Relationships: [];
      };
      decks: {
        Row: {
          id: string;
          slug: string;
          name: string;
          archetype: string | null;
          tier: Tier;
          tier_rank: number;
          summary: string | null;
          guide: string | null;
          champion_card_ids: string[];
          author_id: string | null;
          is_featured: boolean;
          updated_at: string;
          created_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["decks"]["Row"], "id" | "created_at" | "updated_at"> & {
          id?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["decks"]["Insert"]>;
        Relationships: [];
      };
      deck_cards: {
        Row: { deck_id: string; card_id: string; quantity: number; board: "main" | "rune" | "sideboard" };
        Insert: Database["public"]["Tables"]["deck_cards"]["Row"];
        Update: Partial<Database["public"]["Tables"]["deck_cards"]["Row"]>;
        Relationships: [];
      };
      glossary_terms: {
        Row: {
          id: string;
          name_en: string;
          term: string;
          is_official: boolean;
          symbol: string | null;
          category: string | null;
          definition: string;
          related_terms: string[];
          card_searchable: boolean;
          created_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["glossary_terms"]["Row"], "id" | "created_at"> & {
          id?: string;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["glossary_terms"]["Insert"]>;
        Relationships: [];
      };
      posts: {
        Row: {
          id: string;
          category: CommunityCategory;
          title: string;
          body: string;
          author_id: string;
          deck_id: string | null;
          view_count: number;
          like_count: number;
          comment_count: number;
          is_notice: boolean;
          is_pinned: boolean;
          notice_priority: number;
          tags: string[];
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<
          Database["public"]["Tables"]["posts"]["Row"],
          | "id"
          | "deck_id"
          | "view_count"
          | "like_count"
          | "comment_count"
          | "is_notice"
          | "is_pinned"
          | "notice_priority"
          | "tags"
          | "created_at"
          | "updated_at"
        > & {
          id?: string;
          deck_id?: string | null;
          is_notice?: boolean;
          is_pinned?: boolean;
          notice_priority?: number;
          tags?: string[];
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["posts"]["Insert"]>;
        Relationships: [];
      };
      post_likes: {
        Row: { post_id: string; user_id: string; created_at: string };
        Insert: { post_id: string; user_id: string; created_at?: string };
        Update: Partial<Database["public"]["Tables"]["post_likes"]["Row"]>;
        Relationships: [];
      };
      saved_decks: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          code: string;
          legend_name: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          name: string;
          code: string;
          legend_name?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["saved_decks"]["Insert"]>;
        Relationships: [];
      };
      deck_shares: {
        Row: { id: string; code: string; created_at: string };
        Insert: { id: string; code: string; created_at?: string };
        Update: Partial<Database["public"]["Tables"]["deck_shares"]["Insert"]>;
        Relationships: [];
      };
      meta_decks: {
        Row: {
          id: string;
          source: string;
          source_id: string;
          source_url: string | null;
          name: string;
          author_name: string | null;
          legend_name: string | null;
          legend_ref: string | null;
          domains: string[];
          deck_code: string;
          card_count: number;
          likes: number;
          views: number;
          is_tournament: boolean;
          published_at: string | null;
          synced_at: string;
        };
        Insert: {
          id?: string;
          source?: string;
          source_id: string;
          source_url?: string | null;
          name: string;
          author_name?: string | null;
          legend_name?: string | null;
          legend_ref?: string | null;
          domains?: string[];
          deck_code: string;
          card_count?: number;
          likes?: number;
          views?: number;
          is_tournament?: boolean;
          published_at?: string | null;
          synced_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["meta_decks"]["Insert"]>;
        Relationships: [];
      };
      notification_dismissals: {
        Row: {
          notification_id: string;
          user_id: string;
          created_at: string;
        };
        Insert: {
          notification_id: string;
          user_id: string;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["notification_dismissals"]["Insert"]>;
        Relationships: [];
      };
      collection_items: {
        Row: {
          user_id: string;
          card_id: string;
          quantity: number;
          updated_at: string;
        };
        Insert: {
          user_id: string;
          card_id: string;
          quantity?: number;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["collection_items"]["Insert"]>;
        Relationships: [];
      };
      notifications: {
        Row: {
          id: string;
          title: string;
          body: string | null;
          href: string | null;
          kind: "notice" | "update" | "event" | "comment";
          /** null = 전체 공지, 값 있으면 그 유저에게만 보이는 개인 알림(댓글 알림 등). */
          user_id: string | null;
          created_by: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          body?: string | null;
          href?: string | null;
          kind?: "notice" | "update" | "event" | "comment";
          user_id?: string | null;
          created_by?: string | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["notifications"]["Insert"]>;
        Relationships: [];
      };
      shops: {
        Row: {
          id: string;
          name: string;
          sido: string;
          sigungu: string | null;
          address: string;
          lat: number | null;
          lng: number | null;
          phone: string | null;
          hours: string | null;
          url: string | null;
          is_official: boolean;
          note: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<
          Database["public"]["Tables"]["shops"]["Row"],
          "id" | "is_official" | "created_at" | "updated_at"
        > & { id?: string; is_official?: boolean; created_at?: string; updated_at?: string };
        Update: Partial<Database["public"]["Tables"]["shops"]["Insert"]>;
        Relationships: [];
      };
      comments: {
        Row: {
          id: string;
          post_id: string;
          parent_id: string | null;
          body: string;
          author_id: string;
          created_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["comments"]["Row"], "id" | "created_at"> & {
          id?: string;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["comments"]["Insert"]>;
        Relationships: [];
      };
      trade_listings: {
        Row: {
          id: string;
          category: TradingCategory;
          title: string;
          description: string | null;
          card_id: string | null;
          card_condition: string | null;
          price: number | null;
          is_negotiable: boolean;
          status: TradeStatus;
          region: string | null;
          images: string[];
          seller_id: string;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<
          Database["public"]["Tables"]["trade_listings"]["Row"],
          "id" | "status" | "created_at" | "updated_at"
        > & { id?: string; status?: TradeStatus; created_at?: string; updated_at?: string };
        Update: Partial<Database["public"]["Tables"]["trade_listings"]["Insert"]>;
        Relationships: [];
      };
      tournaments: {
        Row: {
          id: string;
          slug: string;
          name: string;
          description: string | null;
          format: string | null;
          status: TournamentStatus;
          category: TournamentCategory;
          starts_at: string;
          ends_at: string | null;
          location: string | null;
          is_online: boolean;
          organizer: string | null;
          registration_url: string | null;
          prize_pool: string | null;
          banner_url: string | null;
          created_at: string;
        };
        Insert: Omit<
          Database["public"]["Tables"]["tournaments"]["Row"],
          "id" | "created_at" | "category"
        > & {
          id?: string;
          created_at?: string;
          category?: TournamentCategory;
        };
        Update: Partial<Database["public"]["Tables"]["tournaments"]["Insert"]>;
        Relationships: [];
      };
      card_prints: {
        Row: {
          id: string;
          card_id: string | null;
          group_id: string;
          name: string;
          name_en: string | null;
          set_code: string | null;
          number: string | null;
          rarity: string | null;
          art_variant: string | null;
          language: string;
          finish: string;
          image_url: string | null;
          justtcg_card_id: string | null;
          tcgplayer_url: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<
          Database["public"]["Tables"]["card_prints"]["Row"],
          "id" | "card_id" | "art_variant" | "language" | "finish" | "created_at" | "updated_at"
        > & {
          id?: string;
          card_id?: string | null;
          art_variant?: string | null;
          language?: string;
          finish?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["card_prints"]["Insert"]>;
        Relationships: [];
      };
      price_snapshots: {
        Row: {
          id: string;
          print_id: string;
          captured_at: string;
          is_current: boolean;
          is_headline: boolean;
          condition: string;
          printing: string;
          market_price: number | null;
          change_24h: number | null;
          change_7d: number | null;
          change_30d: number | null;
          change_90d: number | null;
          avg_price_30d: number | null;
          min_price_90d: number | null;
          max_price_90d: number | null;
          history: { t: number; p: number }[];
          currency: string;
          tcgplayer_sku: string | null;
        };
        Insert: Omit<
          Database["public"]["Tables"]["price_snapshots"]["Row"],
          "id" | "captured_at" | "is_headline" | "history"
        > & {
          id?: string;
          captured_at?: string;
          is_headline?: boolean;
          history?: { t: number; p: number }[];
        };
        Update: Partial<Database["public"]["Tables"]["price_snapshots"]["Insert"]>;
        Relationships: [];
      };
      event_sync_cache: {
        Row: {
          id: string;
          payload: Json;
          event_count: number;
          store_qualifier_count: number;
          bye_count: number;
          source_updated_at: string | null;
          updated_at: string;
        };
        Insert: {
          id: string;
          payload: Json;
          event_count?: number;
          store_qualifier_count?: number;
          bye_count?: number;
          source_updated_at?: string | null;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["event_sync_cache"]["Insert"]>;
        Relationships: [];
      };
      market_listings: {
        Row: {
          id: string;
          user_id: string;
          author_name: string;
          type: MarketListingType;
          card_id: string;
          card_name_ko: string;
          card_name_en: string;
          card_code: string;
          card_image_url: string | null;
          language: MarketCardLanguage;
          is_foil: boolean;
          condition: MarketCondition;
          price_krw: number;
          quantity: number;
          trade_method: MarketTradeMethod;
          region: string | null;
          contact_link: string;
          note: string | null;
          grade: MarketGrade | null;
          status: MarketListingStatus;
          report_count: number;
          expires_at: string;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<
          Database["public"]["Tables"]["market_listings"]["Row"],
          | "id" | "status" | "report_count" | "expires_at" | "created_at" | "updated_at" | "card_name_en" | "card_code" | "grade"
        > & {
          id?: string;
          status?: MarketListingStatus;
          report_count?: number;
          expires_at?: string;
          created_at?: string;
          updated_at?: string;
          card_name_en?: string;
          card_code?: string;
          grade?: MarketGrade | null;
        };
        Update: Partial<Database["public"]["Tables"]["market_listings"]["Insert"]>;
        Relationships: [];
      };
      market_reports: {
        Row: {
          id: string;
          listing_id: string;
          reporter_key: string;
          reporter_id: string | null;
          reason: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          listing_id: string;
          reporter_key: string;
          reporter_id?: string | null;
          reason?: string | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["market_reports"]["Insert"]>;
        Relationships: [];
      };
      market_general_reports: {
        Row: {
          id: string;
          user_id: string | null;
          reporter_key: string;
          ip_hash: string;
          dedupe_key: string;
          category: MarketGeneralReportCategory;
          target_ref: string | null;
          detail: string;
          status: "new" | "reviewing" | "closed";
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id?: string | null;
          reporter_key: string;
          ip_hash: string;
          dedupe_key: string;
          category: MarketGeneralReportCategory;
          target_ref?: string | null;
          detail: string;
          status?: "new" | "reviewing" | "closed";
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["market_general_reports"]["Insert"]>;
        Relationships: [];
      };
      community_decks: {
        Row: {
          id: string;
          user_id: string;
          author_name: string;
          title: string;
          description: string | null;
          deck_code: string;
          legend_code: string;
          domains: string[];
          main_count: number;
          side_count: number;
          has_banned: boolean;
          like_count: number;
          report_count: number;
          status: CommunityDeckStatus;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          author_name?: string;
          title: string;
          description?: string | null;
          deck_code: string;
          legend_code: string;
          domains?: string[];
          main_count?: number;
          side_count?: number;
          has_banned?: boolean;
          like_count?: number;
          report_count?: number;
          status?: CommunityDeckStatus;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["community_decks"]["Insert"]>;
        Relationships: [];
      };
      community_deck_likes: {
        Row: {
          deck_id: string;
          user_id: string;
          created_at: string;
        };
        Insert: {
          deck_id: string;
          user_id: string;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["community_deck_likes"]["Insert"]>;
        Relationships: [];
      };
      community_deck_reports: {
        Row: {
          id: string;
          deck_id: string;
          reporter_key: string;
          reporter_id: string | null;
          reason: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          deck_id: string;
          reporter_key: string;
          reporter_id?: string | null;
          reason?: string | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["community_deck_reports"]["Insert"]>;
        Relationships: [];
      };
      event_alert_subscriptions: {
        Row: {
          id: string;
          user_id: string;
          kind: "event" | "filter";
          event_id: string | null;
          event_date: string | null;
          event_snap: Json | null;
          reminder_key: string | null;
          removed_notified: boolean;
          filter: Json | null;
          baseline_ids: string[];
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          kind: "event" | "filter";
          event_id?: string | null;
          event_date?: string | null;
          event_snap?: Json | null;
          reminder_key?: string | null;
          removed_notified?: boolean;
          filter?: Json | null;
          baseline_ids?: string[];
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["event_alert_subscriptions"]["Insert"]>;
        Relationships: [];
      };
      event_alert_deliveries: {
        Row: {
          id: string;
          subscription_id: string;
          user_id: string;
          event_id: string;
          alert_type: "new_event" | "event_changed" | "event_reminder" | "event_removed";
          dedupe_key: string;
          notification_id: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          subscription_id: string;
          user_id: string;
          event_id: string;
          alert_type: "new_event" | "event_changed" | "event_reminder" | "event_removed";
          dedupe_key?: string;
          notification_id?: string | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["event_alert_deliveries"]["Insert"]>;
        Relationships: [];
      };
      event_alert_audit: {
        Row: {
          id: number;
          user_id: string;
          action: string;
          created_at: string;
        };
        Insert: {
          id?: number;
          user_id: string;
          action: string;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["event_alert_audit"]["Insert"]>;
        Relationships: [];
      };
    };
    Views: { [_ in never]: never };
    Functions: {
      increment_view_count: {
        Args: { table_name: string; row_id: string };
        Returns: undefined;
      };
      username_available: {
        Args: { name: string };
        Returns: boolean;
      };
      report_market_listing: {
        Args: {
          p_listing_id: string;
          p_reporter_key: string;
          p_reporter_id?: string | null;
          p_reason?: string | null;
        };
        Returns: Json;
      };
      submit_market_general_report: {
        Args: {
          p_user_id: string | null;
          p_reporter_key: string;
          p_ip_hash: string;
          p_dedupe_key: string;
          p_category: string;
          p_target_ref: string | null;
          p_detail: string;
        };
        Returns: Json;
      };
      toggle_community_deck_like: {
        Args: {
          p_deck_id: string;
          p_user_id: string;
        };
        Returns: Json;
      };
      report_community_deck: {
        Args: {
          p_deck_id: string;
          p_reporter_key: string;
          p_reporter_id?: string | null;
          p_reason?: string | null;
        };
        Returns: Json;
      };
      event_alert_hit_rate: {
        Args: { p_user_id: string; p_action: string };
        Returns: boolean;
      };
      event_alert_watch_event: {
        Args: { p_user_id: string; p_event: Json };
        Returns: Json;
      };
      event_alert_unwatch_event: {
        Args: { p_user_id: string; p_event_id: string };
        Returns: Json;
      };
      event_alert_subscribe_filter: {
        Args: { p_user_id: string; p_filter: Json; p_baseline: string[] };
        Returns: Json;
      };
      event_alert_unsubscribe: {
        Args: { p_user_id: string; p_id: string };
        Returns: Json;
      };
    };
    Enums: {
      tier: Tier;
      community_category: CommunityCategory;
      trading_category: TradingCategory;
      trade_status: TradeStatus;
      tournament_status: TournamentStatus;
      report_status: ReportStatus;
      user_role: "user" | "editor" | "admin" | "store";
      deck_board: "main" | "rune" | "sideboard";
    };
    CompositeTypes: { [_ in never]: never };
  };
}

// 편의 별칭
export type Report = Database["public"]["Tables"]["reports"]["Row"];
export type Card = Database["public"]["Tables"]["cards"]["Row"];
export type Deck = Database["public"]["Tables"]["decks"]["Row"];
export type GlossaryTerm = Database["public"]["Tables"]["glossary_terms"]["Row"];
export type Post = Database["public"]["Tables"]["posts"]["Row"];
export type Comment = Database["public"]["Tables"]["comments"]["Row"];
export type TradeListing = Database["public"]["Tables"]["trade_listings"]["Row"];
export type Tournament = Database["public"]["Tables"]["tournaments"]["Row"];
export type Profile = Database["public"]["Tables"]["profiles"]["Row"];
export type CardPrint = Database["public"]["Tables"]["card_prints"]["Row"];
export type PriceSnapshot = Database["public"]["Tables"]["price_snapshots"]["Row"];
export type SavedDeck = Database["public"]["Tables"]["saved_decks"]["Row"];
export type Shop = Database["public"]["Tables"]["shops"]["Row"];
export type Notification = Database["public"]["Tables"]["notifications"]["Row"];
export type EventSyncCache = Database["public"]["Tables"]["event_sync_cache"]["Row"];
export type MarketListing = Database["public"]["Tables"]["market_listings"]["Row"];
export type MarketReport = Database["public"]["Tables"]["market_reports"]["Row"];
export type CommunityDeckRow = Database["public"]["Tables"]["community_decks"]["Row"];
export type EventAlertSubscriptionRow = Database["public"]["Tables"]["event_alert_subscriptions"]["Row"];
