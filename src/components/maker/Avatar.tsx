import Image from 'next/image';
export function Avatar({index,size=64,className=''}:{index:number;size?:number;className?:string}) {
  return <Image src={`/avatars/${index+1}.png`} alt={`Avatar maker ${index+1}`} width={size} height={size} className={`avatar-image ${className}`} />;
}
