import { createPartner } from "@/services/partner.service";

export async function POST(request: Request) {
  console.log(request)
  try{
    console.log(request)
    const body = await request.json()
    console.log(body)
    const partner = await createPartner(body)
    return Response.json(partner, {
      status: 201
    })
  }catch(error){
    console.error(error)
    return Response.json(
      {
        message: 'Не удалось создать заявку'
      },
      {
        status: 500
      }
    )
  }
 
}