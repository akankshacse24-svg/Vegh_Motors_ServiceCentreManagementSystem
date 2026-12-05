import { Booking, BookingStatus } from './types';
const KEY='vegh_motors_bookings_v1';
const ENQ='vegh_motors_enquiries_v1';
export function getBookings():Booking[]{ if(typeof window==='undefined') return []; try{return JSON.parse(localStorage.getItem(KEY)||'[]')}catch{return[]} }
export function saveBooking(b:Booking){const all=getBookings();localStorage.setItem(KEY,JSON.stringify([b,...all]));return b}
export function updateBooking(id:string,patch:Partial<Booking>){const all=getBookings().map(b=>b.id===id?{...b,...patch,updatedAt:new Date().toISOString()}:b);localStorage.setItem(KEY,JSON.stringify(all));return all.find(b=>b.id===id)}
export function createRef(){return `VM-${new Date().getFullYear()}-${Math.random().toString(36).slice(2,7).toUpperCase()}`}
export function seedDemo(){if(getBookings().length)return; const now=new Date().toISOString(); const b:Booking={id:'demo-1',referenceNumber:'VM-DEMO-001',customer:{id:'cust-demo',name:'Demo Customer',phone:'9000000000',email:'demo@example.com',preferredContactMethod:'WhatsApp'},motorcycle:{id:'bike-demo',customerId:'cust-demo',manufacturer:'Yamaha',model:'Demo Motorcycle',registrationNumber:'KA00XX0000',manufactureYear:2023,fuelType:'Petrol',odometer:12500},serviceType:'Periodic maintenance',issueDescription:'Demonstration booking only.',preferredDate:'2026-10-05',preferredTime:'10:00 AM–12:00 PM',pickupDropRequired:false,roadsideAssistanceRequired:false,status:'REQUEST_RECEIVED',customerApproval:'Pending',createdAt:now,updatedAt:now};saveBooking(b)}
export const statusLabels:Record<BookingStatus,string>={REQUEST_RECEIVED:'Request received',APPOINTMENT_CONFIRMED:'Appointment confirmed',INSPECTION_IN_PROGRESS:'Inspection in progress',ESTIMATE_SHARED:'Estimate shared',WORK_IN_PROGRESS:'Work in progress',READY_FOR_DELIVERY:'Ready for delivery',COMPLETED:'Completed',CANCELLED:'Cancelled'};
export function saveEnquiry(x:unknown){const all=typeof window==='undefined'?[]:JSON.parse(localStorage.getItem(ENQ)||'[]');localStorage.setItem(ENQ,JSON.stringify([x,...all]));}
export function getEnquiries(){if(typeof window==='undefined')return [];return JSON.parse(localStorage.getItem(ENQ)||'[]')}
