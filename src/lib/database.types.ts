export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          email: string
          name: string
          phone: string | null
          role: 'customer' | 'courier'
          is_online: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          email: string
          name: string
          phone?: string | null
          role: 'customer' | 'courier'
          is_online?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string
          name?: string
          phone?: string | null
          role?: 'customer' | 'courier'
          is_online?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      orders: {
        Row: {
          id: string
          customer_id: string
          courier_id: string | null
          pickup_address: string
          pickup_lat: number
          pickup_lng: number
          destination_address: string
          destination_lat: number
          destination_lng: number
          distance_km: number
          price: number
          status: 'pending' | 'assigned' | 'accepted' | 'in_transit' | 'completed' | 'cancelled'
          customer_name: string
          customer_phone: string
          notes: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          customer_id: string
          courier_id?: string | null
          pickup_address: string
          pickup_lat: number
          pickup_lng: number
          destination_address: string
          destination_lat: number
          destination_lng: number
          distance_km: number
          price: number
          status?: 'pending' | 'assigned' | 'accepted' | 'in_transit' | 'completed' | 'cancelled'
          customer_name: string
          customer_phone: string
          notes?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          customer_id?: string
          courier_id?: string | null
          pickup_address?: string
          pickup_lat?: number
          pickup_lng?: number
          destination_address?: string
          destination_lat?: number
          destination_lng?: number
          distance_km?: number
          price?: number
          status?: 'pending' | 'assigned' | 'accepted' | 'in_transit' | 'completed' | 'cancelled'
          customer_name?: string
          customer_phone?: string
          notes?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      order_cancellations: {
        Row: {
          id: string
          order_id: string
          customer_id: string
          reason: string
          cancelled_at: string
        }
        Insert: {
          id?: string
          order_id: string
          customer_id: string
          reason: string
          cancelled_at?: string
        }
        Update: {
          id?: string
          order_id?: string
          customer_id?: string
          reason?: string
          cancelled_at?: string
        }
      }
    }
  }
}
