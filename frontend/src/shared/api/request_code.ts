type RequestCodeResponse = {
    success: boolean
}

export async function requestCode(phone: string): Promise<RequestCodeResponse> {
    const res = await fetch('/api/request_code',{
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({phone})
    })
    console.log(res)
    if(!res.ok){
        throw new Error('Failed to fetch request code')
    }

    return res.json()
}