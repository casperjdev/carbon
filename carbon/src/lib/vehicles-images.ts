'use server';
import { supabase } from '@/utils/supabase/private';

export interface VehicleQuery {
  make: string;
  model: string;
  year?: string;
}

export async function fetchMotorcycleImage(make: string, model: string, year?: number): Promise<string | null>{
  if (!make || !model) return null;
  const apiKey = process.env.CARIMAGES_API_KEY;
  const apiSecret = process.env.CARIMAGES_SECRET_KEY;
  if (!apiKey || !apiSecret) {
    console.error('Missing CarImages credentials in .env.local');
    return null;
  }
  const cleanMake = encodeURIComponent(make.trim());
  const cleanModel = encodeURIComponent(model.replace(/\(.*\)/g, '').trim());
  const storedImgUrl = await getMotorcycleImageFromDB(cleanMake, cleanModel, year?.toString());
  if (storedImgUrl) {
    return storedImgUrl;
  }
  let url = `https://carimagesapi.com/api/v1/signed-url?api_key=${apiKey}&api_secret=${apiSecret}&type=moto&make=${cleanMake}&model=${cleanModel}`;
  if (year) {
    url += `&year=${year}`;
  }
  try {
    const response = await fetch(url);
    if (!response.ok) {
      console.warn(`CarImagesAPI rejected signed URL request: ${response.status}`);
      return null;
    }

    const data = await response.json();
    if(data.url){
      await storeMotorcycleImageInDB(cleanMake, cleanModel, year?.toString() || null, data.url);
    }
    return data?.url || null;
    
  } catch (error) {
    console.error(`Failed to generate signed URL for ${make} ${model}:`, error);
    return null;
  }
}

export async function fetchBatchMotorcycleImages(
  vehicles: VehicleQuery[]
): Promise<(string | null)[]> {
  const apiKey = process.env.CARIMAGES_API_KEY;
  const apiSecret = process.env.CARIMAGES_SECRET_KEY;

  if (!apiKey || !apiSecret) {
    console.error('Missing CarImages credentials in .env.local');
    return vehicles.map(() => null);
  }

  const batchLimit = vehicles.slice(0, 50);
  if (batchLimit.length === 0) return [];

  const normalizedBatch = batchLimit.map((v, index) => {
    const make_key = v.make.trim().toLowerCase();
    const model_key = v.model.replace(/\(.*\)/g, '').trim().toLowerCase();
    const year = v.year ? parseInt(v.year.trim(), 10) : 0; 
    
    return { originalIndex: index, raw: v, make_key, model_key, year };
  });

  const orString = normalizedBatch
    .map(v => `and(make_key.eq.${v.make_key},model_key.eq.${v.model_key},year.eq.${v.year})`)
    .join(',');

  const { data: existingRecords, error: dbError } = await supabase
    .from('motorcycle_images') 
    .select('make_key, model_key, year, image_url') 
    .or(orString);

  if (dbError) {
    console.error("Supabase fetch error:", dbError.message);
  }

  const existingMap = new Map<string, string>();
  (existingRecords ?? []).forEach(record => {
    existingMap.set(`${record.make_key}|${record.model_key}|${record.year}`, record.image_url);
  });

  const results: (string | null)[] = new Array(batchLimit.length).fill(null);
  const missingVehicles: typeof normalizedBatch = [];

  normalizedBatch.forEach((v) => {
    const key = `${v.make_key}|${v.model_key}|${v.year}`;
    if (existingMap.has(key)) {
      results[v.originalIndex] = existingMap.get(key) as string;
    } else {
      missingVehicles.push(v);
    }
  });

  if (missingVehicles.length > 0) {
    const url = `https://carimagesapi.com/api/v1/signed-urls?api_key=${apiKey}`;
    
    const payload = {
      expires_in: 604800,
      images: missingVehicles.map(mv => ({
        make: mv.raw.make.trim(),
        model: mv.raw.model.replace(/\(.*\)/g, '').trim(),
        ...(mv.raw.year ? { year: mv.raw.year.trim() } : {}),
        type: 'moto' 
      }))
    };

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Api-Secret': apiSecret
        },
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        const data = await response.json();
        if (data?.urls && Array.isArray(data.urls)) {
          
          const recordsToInsert: any[] = [];
          const expirationDate = new Date();
          expirationDate.setSeconds(expirationDate.getSeconds() + 604800);

          missingVehicles.forEach((mv, i) => {
            const fetchedUrl = data.urls[i] || null;
            results[mv.originalIndex] = fetchedUrl;
            if (fetchedUrl) {
              recordsToInsert.push({
                make_key: mv.make_key, 
                model_key: mv.model_key, 
                year: mv.year, 
                image_url: fetchedUrl, 
                expires_at: expirationDate.toISOString(),
                is_primary: true
              });
            }
          });

          if (recordsToInsert.length > 0) {
            const { error: insertError } = await supabase
              .from('motorcycle_images') 
              .insert(recordsToInsert);

            if (insertError) {
              console.error("Failed to insert new URLs to Supabase:", insertError.message);
            }
          }

        }
      } else {
        const errorText = await response.text();
        console.error(`CarImagesAPI batch request failed (${response.status}):`, errorText);
      }
    } catch (error) {
      console.error('Failed to execute batch image fetch:', error);
    }
  }

  return results;
}

async function getMotorcycleImageFromDB(make: string, model: string, year?: string): Promise<string | null> {
  const nowIso = new Date().toISOString();
  
  const { data, error } = await supabase
    .from('motorcycle_images')
    .select('image_url')
    .eq('make_key', make)
    .eq('model_key', model)
    .eq('year', year)
    .eq('is_primary', true)
    .gt('expires_at', nowIso) 
    .maybeSingle();
  if (error) {
        console.error('Error fetching favorites:', error.message, error.code, error.details);
        throw new Error('Failed to fetch favorites');
  }
  return data?.image_url || null;
}

async function storeMotorcycleImageInDB(make: string, model: string, year: string | null, imageUrl: string) {
  const expirationDate = new Date();
  expirationDate.setSeconds(expirationDate.getSeconds() + 604800);

  const { data, error } = await supabase
      .from('motorcycle_images')
      .upsert({
        make_key: make,
        model_key: model,
        year: year,
        image_url: imageUrl,
        expires_at: expirationDate.toISOString(),
        is_primary: true
      }, { 
        onConflict: 'make_key, model_key, year' 
      }).select();
  if (error) {
    console.error('Error storing moto image:', error.message, error.code, error.details);
    throw new Error('Failed to store moto image');
  }
  return data;
}