import { AwsClient } from "aws4fetch";
import artwork from "@/lib/engine/artwork.json";

export async function GET(_request:Request,{params}:{params:Promise<{key:string[]}>}){
 const key=(await params).key.join("/");
 if(!artwork.includes(key))return new Response(null,{status:404});
 const {ENGINE_S3_ENDPOINT,ENGINE_S3_ACCESS_KEY,ENGINE_S3_SECRET_KEY}=process.env;
 if(!ENGINE_S3_ENDPOINT||!ENGINE_S3_ACCESS_KEY||!ENGINE_S3_SECRET_KEY)return new Response(null,{status:503});
 const client=new AwsClient({accessKeyId:ENGINE_S3_ACCESS_KEY,secretAccessKey:ENGINE_S3_SECRET_KEY,service:"s3",region:"us-east-2"});
 const result=await client.fetch(ENGINE_S3_ENDPOINT.replace(/\/$/,"")+"/campaign-images/"+key.split("/").map(encodeURIComponent).join("/"));
 if(!result.ok)return new Response(null,{status:502});
 const type=result.headers.get("content-type")||"image/png";
 if(!/^image\/(png|jpeg|webp)$/.test(type))return new Response(null,{status:502});
 return new Response(result.body,{headers:{"Content-Type":type,"Cache-Control":"public, max-age=3600, s-maxage=86400","X-Content-Type-Options":"nosniff"}});
}
