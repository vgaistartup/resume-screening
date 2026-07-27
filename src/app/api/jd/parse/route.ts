import { NextResponse } from 'next/server';
import { createClient } from '@/lib/db/server';
import { parseJd } from '@/lib/ai/pipeline';

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    
    // Check authentication
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { jdText } = await request.json();
    if (!jdText || typeof jdText !== 'string') {
      return NextResponse.json({ error: 'jdText is required and must be a string' }, { status: 400 });
    }

    const parsedJd = await parseJd(jdText);

    return NextResponse.json({ parsedJd });
  } catch (error: any) {
    console.error('Error in /api/jd/parse:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
