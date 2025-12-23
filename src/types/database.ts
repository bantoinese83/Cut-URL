export interface Link {
  id: string;
  created_at: string;
  user_id: string;
  long_url: string;
  short_key: string;
  title: string | null;
  clicks_count: number;
  version: number;
}

export interface Click {
  id: string;
  link_id: string;
  short_key: string;
  country: string;
  city: string;
  ip_address: string | null;
  user_agent: string | null;
  clicked_at: string;
}
