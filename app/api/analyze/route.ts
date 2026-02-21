import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const { text } = await req.json();

    const gasUrl = process.env.GAS_URL;
    const authKey = process.env.AUTH_KEY;

    if (!gasUrl || !authKey) {
      return NextResponse.json(
        { error: '환경 변수가 설정되지 않았습니다. (GAS_URL, AUTH_KEY)' },
        { status: 500 }
      );
    }

    // GAS로 요청 전달
    const response = await fetch(gasUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        text,
        authKey,
      }),
    });

    const data = await response.json();

    if (data.status === 'error') {
      return NextResponse.json({ error: data.message }, { status: 400 });
    }

    return NextResponse.json(data.data);

  } catch (error) {
    console.error('API Route Error:', error);
    return NextResponse.json(
      { error: '서버 내부 오류가 발생했습니다.' },
      { status: 500 }
    );
  }
}
