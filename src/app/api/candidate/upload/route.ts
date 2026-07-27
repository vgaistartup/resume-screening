import { NextResponse } from 'next/server';
import { createServiceRoleClient } from '@/lib/db/serviceRole';
import { extractTextFromBuffer } from '@/lib/parser/extractor';
import { createClient as createServerClient } from '@/lib/db/server';

export const maxDuration = 60; // Set timeout for uploading/parsing

export async function POST(request: Request) {
  const isMock =
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    process.env.NEXT_PUBLIC_SUPABASE_URL.includes('placeholder') ||
    !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY.includes('placeholder');

  try {
    // 1. Authenticate Recruiter
    const userClient = await createServerClient();
    const { data: { user }, error: authError } = await userClient.auth.getUser();
    if (authError || !user) {
      // In mock mode, we bypass server auth to allow local dev testing
      if (!isMock) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
      }
    }

    const formData = await request.formData();
    const file = formData.get('file') as File | null;
    const requirementId = formData.get('requirementId') as string | null;
    const name = formData.get('name') as string | null;
    const email = formData.get('email') as string | null;

    if (!file || !requirementId) {
      return NextResponse.json({ error: 'file and requirementId are required' }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const ext = file.name.split('.').pop()?.toLowerCase() || '';
    const mimeType = file.type || '';

    // Check if the uploaded file is an image
    const isImage = mimeType.startsWith('image/') || ['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(ext);

    if (isImage) {
      if (isMock) {
        return NextResponse.json({ error: 'NEEDS_OCR' }, { status: 400 });
      } else {
        // Create candidate with NEEDS_OCR status in Real Mode
        const supabase = createServiceRoleClient();
        
        // Resolve Org ID
        const { data: member } = await supabase
          .from('org_members')
          .select('org_id')
          .eq('user_id', user?.id)
          .limit(1)
          .single();

        const { data: candidate, error: candidateError } = await supabase
          .from('candidates')
          .insert({
            org_id: member?.org_id || '00000000-0000-0000-0000-000000000000',
            requirement_id: requirementId,
            name: name || file.name.split('.')[0],
            email: email || '',
            status: 'error',
            error: 'Needs OCR (Scanned document or image)',
          })
          .select()
          .single();

        if (candidateError) throw candidateError;
        return NextResponse.json({ success: true, candidate });
      }
    }

    // 2. If Mock Mode, parse the file on the server and return the text for frontend simulation
    if (isMock) {
      try {
        const text = await extractTextFromBuffer(buffer, ext);
        return NextResponse.json({
          success: true,
          isMock: true,
          text,
          name: name || file.name.split('.')[0],
          email: email || '',
        });
      } catch (err: any) {
        if (err.message === 'NEEDS_OCR') {
          return NextResponse.json({ error: 'NEEDS_OCR' }, { status: 400 });
        }
        return NextResponse.json({ error: `Parsing failed: ${err.message}` }, { status: 400 });
      }
    }

    // 3. Real Mode: Upload to Supabase Storage and Insert to DB
    const supabase = createServiceRoleClient();
    
    // Resolve organization ID
    const { data: member } = await supabase
      .from('org_members')
      .select('org_id')
      .eq('user_id', user?.id)
      .limit(1)
      .single();

    const orgId = member?.org_id || '00000000-0000-0000-0000-000000000000';
    const filePath = `${requirementId}/${Date.now()}_${file.name}`;
    
    const { error: uploadError } = await supabase.storage
      .from('resumes')
      .upload(filePath, buffer, {
        contentType: mimeType,
        upsert: true,
      });

    if (uploadError) {
      throw new Error(`Storage upload failed: ${uploadError.message}`);
    }

    // Extract text from the file (check if it requires OCR)
    let rawText = '';
    let status = 'queued';
    let errorText = null;

    try {
      rawText = await extractTextFromBuffer(buffer, ext);
    } catch (err: any) {
      if (err.message === 'NEEDS_OCR') {
        status = 'error';
        errorText = 'Needs OCR (Scanned document or image)';
      } else {
        throw err;
      }
    }

    // Insert Candidate Record
    const { data: candidate, error: candidateError } = await supabase
      .from('candidates')
      .insert({
        org_id: orgId,
        requirement_id: requirementId,
        name: name || file.name.split('.')[0],
        email: email || '',
        resume_file_path: filePath,
        raw_text: rawText,
        status: status,
        error: errorText,
      })
      .select()
      .single();

    if (candidateError) {
      throw new Error(`Failed to create candidate record: ${candidateError.message}`);
    }

    return NextResponse.json({ success: true, candidate });
  } catch (error: any) {
    console.error('Error in /api/candidate/upload:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
