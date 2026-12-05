
import type { RowDataPacket } from 'mysql2';
import pool from '@/lib/db';
import { business } from '@/lib/config';

export type WebsiteSettings = {
  name: string;
  tagline: string;
  address: string;
  phone: string;
  whatsapp: string;
  email: string;
  hours: string;
  landmark: string;
  mapQuery: string;
};

export async function getWebsiteSettings(): Promise<WebsiteSettings> {
  try {
    const [rows] = await pool.execute<RowDataPacket[]>(
      'SELECT setting_key, setting_value FROM website_settings'
    );

    const settings: Record<string, string> = {};

    for (const row of rows) {
      settings[row.setting_key] = row.setting_value ?? '';
    }

    return {
      name: settings.name || business.name,
      tagline: settings.tagline || business.tagline,
      address: settings.address || business.address,
      phone: settings.phone || business.phone,
      whatsapp: settings.whatsapp || business.whatsapp,
      email: settings.email || business.email,
      hours: settings.hours || business.hours,
      landmark: settings.landmark || business.landmark,
      mapQuery: settings.mapQuery || business.mapQuery,
    };
  } catch (error) {
    console.error('Website settings loading error:', error);

    return {
      name: business.name,
      tagline: business.tagline,
      address: business.address,
      phone: business.phone,
      whatsapp: business.whatsapp,
      email: business.email,
      hours: business.hours,
      landmark: business.landmark,
      mapQuery: business.mapQuery,
    };
  }
}
