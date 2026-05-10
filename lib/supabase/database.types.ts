export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      app_users: {
        Row: {
          id: string;
          email: string;
          display_name: string | null;
          is_active: boolean;
          is_admin: boolean;
          notify_by_email: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          email: string;
          display_name?: string | null;
          is_active?: boolean;
          is_admin?: boolean;
          notify_by_email?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          email?: string;
          display_name?: string | null;
          is_active?: boolean;
          is_admin?: boolean;
          notify_by_email?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      item_categories: {
        Row: {
          id: string;
          slug: string;
          name: string;
          color_token: string;
          sort_order: number;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          slug: string;
          name: string;
          color_token?: string;
          sort_order?: number;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          slug?: string;
          name?: string;
          color_token?: string;
          sort_order?: number;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      item_units: {
        Row: {
          id: string;
          slug: string;
          name: string;
          sort_order: number;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          slug: string;
          name: string;
          sort_order?: number;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          slug?: string;
          name?: string;
          sort_order?: number;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      shopping_items: {
        Row: {
          id: string;
          app_user_id: string;
          category_id: string;
          unit_id: string;
          name: string;
          note: string | null;
          quantity: number;
          is_completed: boolean;
          sort_order: number;
          completed_at: string | null;
          bought_at: string | null;
          bought_by_user_id: string | null;
          purchased_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          app_user_id: string;
          category_id: string;
          unit_id: string;
          name: string;
          note?: string | null;
          quantity?: number;
          is_completed?: boolean;
          sort_order?: number;
          completed_at?: string | null;
          bought_at?: string | null;
          bought_by_user_id?: string | null;
          purchased_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          app_user_id?: string;
          category_id?: string;
          unit_id?: string;
          name?: string;
          note?: string | null;
          quantity?: number;
          is_completed?: boolean;
          sort_order?: number;
          completed_at?: string | null;
          bought_at?: string | null;
          bought_by_user_id?: string | null;
          purchased_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};

type PublicSchema = Database["public"];

export type TableName = keyof PublicSchema["Tables"];

export type TableRow<TTableName extends TableName> =
  PublicSchema["Tables"][TTableName]["Row"];

export type TableInsert<TTableName extends TableName> =
  PublicSchema["Tables"][TTableName]["Insert"];

export type TableUpdate<TTableName extends TableName> =
  PublicSchema["Tables"][TTableName]["Update"];
