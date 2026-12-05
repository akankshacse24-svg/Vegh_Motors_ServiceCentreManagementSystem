import type {Metadata} from 'next';
import Link from 'next/link';
import {AlertTriangle, MapPin, Phone, Wrench, ArrowRight} from 'lucide-react';
import {business} from '@/lib/config';
import RoadsideRequestForm from './RoadsideRequestForm';

export const metadata: Metadata = {
  title: 'Roadside Assistance',
  description: 'Request motorcycle roadside assistance from Vegh Motors in Bengaluru.',
};

export default function Roadside() {
  return (
    <section className="section">
      <div className="container max-w-5xl">
        <div className="grid lg:grid-cols-[1.05fr_.95fr] gap-10 items-start">
          <div>
            <div className="eyebrow">Roadside assistance</div>
            <h1 className="display text-4xl sm:text-5xl font-bold mt-2">Stuck with a motorcycle problem?</h1>
            <p className="text-gray-600 mt-5 text-lg leading-8">
              Tell the workshop what happened and where the motorcycle is located. Roadside support is subject to technician availability, distance and the type of fault.
            </p>
            <div className="grid gap-4 mt-8">
              <Info icon={<AlertTriangle size={20}/>} title="Describe the problem" text="No-start, puncture, battery issue or another roadside fault." />
              <Info icon={<MapPin size={20}/>} title="Share your location" text="Provide a useful landmark or location description so the workshop can assess availability." />
              <Info icon={<Wrench size={20}/>} title="Wait for confirmation" text="Submitting a request does not guarantee dispatch. The workshop confirms availability first." />
            </div>
          </div>

          <RoadsideRequestForm />
        </div>
      </div>
    </section>
  );
}

function Info({icon,title,text}:{icon:React.ReactNode;title:string;text:string}) {
  return <div className="card p-5 flex gap-4"><div className="h-10 w-10 shrink-0 rounded-xl bg-[#f1ece8] text-[#e54b32] grid place-items-center">{icon}</div><div><h3 className="font-bold">{title}</h3><p className="text-sm text-gray-600 mt-1 leading-6">{text}</p></div></div>;
} 
