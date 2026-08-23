import { CreatePartnerDto } from "@/widgets/About/Partner/partner-request/types";

export async function postPartnerFormData(data: CreatePartnerDto) {
    const res = await fetch('/api/partner', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
    });
    const result = await res.json()
    console.log(result)
    return result 
}