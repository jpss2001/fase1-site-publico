
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  
  "graphql_public": {
          Tables: {
            [_ in never]: never
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "graphql":
{ Args: { "extensions"?: Json,"operationName"?: string,"query"?: string,"variables"?: Json }; Returns: Json
                           }
          }
          Enums: {
            [_ in never]: never
          }
          CompositeTypes: {
            [_ in never]: never
          }
        },"public": {
          Tables: {
            "agencies": {
                  Row: {
                    "about_text": string | null,"address": string | null,"created_at": string,"email": string | null,"hero_image_credit": string | null,"hero_image_credit_url": string | null,"hero_image_url": string | null,"id": string,"logo_url": string | null,"name": string,"phone": string | null,"primary_color": string | null,"privacy_text": string | null,"secondary_color": string | null,"slug": string,"terms_text": string | null,"whatsapp": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "about_text"?: string | null,"address"?: string | null,"created_at"?: string,"email"?: string | null,"hero_image_credit"?: string | null,"hero_image_credit_url"?: string | null,"hero_image_url"?: string | null,"id"?: string,"logo_url"?: string | null,"name": string,"phone"?: string | null,"primary_color"?: string | null,"privacy_text"?: string | null,"secondary_color"?: string | null,"slug": string,"terms_text"?: string | null,"whatsapp"?: string | null
                  }
                  Update: {
                    "about_text"?: string | null,"address"?: string | null,"created_at"?: string,"email"?: string | null,"hero_image_credit"?: string | null,"hero_image_credit_url"?: string | null,"hero_image_url"?: string | null,"id"?: string,"logo_url"?: string | null,"name"?: string,"phone"?: string | null,"primary_color"?: string | null,"privacy_text"?: string | null,"secondary_color"?: string | null,"slug"?: string,"terms_text"?: string | null,"whatsapp"?: string | null
                  }
                  Relationships: [
                    
                  ]
                },"developments": {
                  Row: {
                    "address": string | null,"agency_id": string,"city": string | null,"created_at": string,"description": string | null,"expected_delivery": string | null,"id": string,"kind": Database["public"]['Enums']["development_kind"],"name": string,"neighborhood": string | null,"published": boolean,"slug": string
                  }
                  ComputedFields: never
                  Insert: {
                    "address"?: string | null,"agency_id": string,"city"?: string | null,"created_at"?: string,"description"?: string | null,"expected_delivery"?: string | null,"id"?: string,"kind": Database["public"]['Enums']["development_kind"],"name": string,"neighborhood"?: string | null,"published"?: boolean,"slug": string
                  }
                  Update: {
                    "address"?: string | null,"agency_id"?: string,"city"?: string | null,"created_at"?: string,"description"?: string | null,"expected_delivery"?: string | null,"id"?: string,"kind"?: Database["public"]['Enums']["development_kind"],"name"?: string,"neighborhood"?: string | null,"published"?: boolean,"slug"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "developments_agency_id_fkey"
      columns: ["agency_id"]
isOneToOne: false
      referencedRelation: "agencies"
      referencedColumns: ["id"]
    }
                  ]
                },"properties": {
                  Row: {
                    "address": string | null,"agency_id": string,"area_m2": number | null,"bathrooms": number,"bedrooms": number,"city": string,"created_at": string,"description": string | null,"development_id": string | null,"featured": boolean,"id": string,"lat": number | null,"lng": number | null,"neighborhood": string,"parking_spots": number,"price": number,"published": boolean,"slug": string,"status": Database["public"]['Enums']["property_status"],"title": string,"type": Database["public"]['Enums']["property_type"],"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "address"?: string | null,"agency_id": string,"area_m2"?: number | null,"bathrooms"?: number,"bedrooms"?: number,"city": string,"created_at"?: string,"description"?: string | null,"development_id"?: string | null,"featured"?: boolean,"id"?: string,"lat"?: number | null,"lng"?: number | null,"neighborhood": string,"parking_spots"?: number,"price": number,"published"?: boolean,"slug": string,"status": Database["public"]['Enums']["property_status"],"title": string,"type": Database["public"]['Enums']["property_type"],"updated_at"?: string
                  }
                  Update: {
                    "address"?: string | null,"agency_id"?: string,"area_m2"?: number | null,"bathrooms"?: number,"bedrooms"?: number,"city"?: string,"created_at"?: string,"description"?: string | null,"development_id"?: string | null,"featured"?: boolean,"id"?: string,"lat"?: number | null,"lng"?: number | null,"neighborhood"?: string,"parking_spots"?: number,"price"?: number,"published"?: boolean,"slug"?: string,"status"?: Database["public"]['Enums']["property_status"],"title"?: string,"type"?: Database["public"]['Enums']["property_type"],"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "properties_agency_id_fkey"
      columns: ["agency_id"]
isOneToOne: false
      referencedRelation: "agencies"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "properties_development_id_fkey"
      columns: ["development_id"]
isOneToOne: false
      referencedRelation: "developments"
      referencedColumns: ["id"]
    }
                  ]
                },"property_photos": {
                  Row: {
                    "agency_id": string,"alt": string | null,"credit": string | null,"credit_url": string | null,"id": string,"position": number,"property_id": string,"storage_path": string
                  }
                  ComputedFields: never
                  Insert: {
                    "agency_id": string,"alt"?: string | null,"credit"?: string | null,"credit_url"?: string | null,"id"?: string,"position"?: number,"property_id": string,"storage_path": string
                  }
                  Update: {
                    "agency_id"?: string,"alt"?: string | null,"credit"?: string | null,"credit_url"?: string | null,"id"?: string,"position"?: number,"property_id"?: string,"storage_path"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "property_photos_agency_id_fkey"
      columns: ["agency_id"]
isOneToOne: false
      referencedRelation: "agencies"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "property_photos_property_id_fkey"
      columns: ["property_id"]
isOneToOne: false
      referencedRelation: "properties"
      referencedColumns: ["id"]
    }
                  ]
                }
          }
          Views: {
            "property_locations": {
                  Row: {
                    "agency_id": string,"city": string,"neighborhood": string
                  }
                  ComputedFields: never
                  Relationships: [
                    {
      foreignKeyName: "properties_agency_id_fkey"
      columns: ["agency_id"]
isOneToOne: false
      referencedRelation: "agencies"
      referencedColumns: ["id"]
    }
                  ]
                }
          }
          Functions: {
            [_ in never]: never
          }
          Enums: {
            "development_kind": "residencial"|"comercial","property_status": "pronto"|"na_planta"|"em_construcao","property_type": "apartamento"|"casa"|"terreno"|"sala_comercial"|"loja"|"galpao"|"cobertura"
          }
          CompositeTypes: {
            [_ in never]: never
          }
        }
}

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
  ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
      Row: infer R
    }
    ? R
    : never
  : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
  ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
      Insert: infer I
    }
    ? I
    : never
  : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
  ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
      Update: infer U
    }
    ? U
    : never
  : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
  ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
  : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
  ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
  : never

export const Constants = {
  "graphql_public": {
          Enums: {
            
          }
        },"public": {
          Enums: {
            "development_kind": ["residencial", "comercial"],"property_status": ["pronto", "na_planta", "em_construcao"],"property_type": ["apartamento", "casa", "terreno", "sala_comercial", "loja", "galpao", "cobertura"]
          }
        }
} as const
