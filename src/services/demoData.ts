import type { Bank, Camp, SampleDonor } from '../types'

export const banks: Bank[] = [
  { name: 'City Care Blood Centre', city: 'Connaught Place, New Delhi', distance: '2.4 km', phone: '+91 11 2345 6789', groups: 'A+, B+, O+, AB−', updated: 'Demo stock • updated 2 hours ago' },
  { name: 'Sanjeevani Multispeciality Hospital', city: 'Karol Bagh, New Delhi', distance: '5.8 km', phone: '+91 11 4567 8901', groups: 'O+, O−, A−', updated: 'Demo stock • updated yesterday' },
  { name: 'Red Cross Blood Bank', city: 'Civil Lines, New Delhi', distance: '8.1 km', phone: '+91 11 2233 4455', groups: 'B+, AB+, A+', updated: 'Demo stock • updated 4 hours ago' },
]

export const camps: Camp[] = [
  { title: 'Community Blood Donation Drive', place: 'India Habitat Centre, New Delhi', date: 'Sat, 20 Dec', time: '9:00 AM – 2:00 PM', tag: 'Open for registration' },
  { title: 'Give the Gift of Life', place: 'Kokilaben Hospital, Mumbai', date: 'Sun, 21 Dec', time: '10:00 AM – 4:00 PM', tag: 'Open for registration' },
  { title: 'Campus Life Drive', place: 'IIT Madras, Chennai', date: 'Tue, 23 Dec', time: '9:30 AM – 1:30 PM', tag: 'Open for registration' },
]

export const sampleDonors: SampleDonor[]=[
 {name:'Asha M.',group:'O+',city:'New Delhi',km:2.8,availableNow:true,optedIn:true,status:'Awaiting reply · simulated'},
 {name:'Rohan K.',group:'O+',city:'New Delhi',km:6.1,availableNow:true,optedIn:true,status:'Interested · simulated'},
 {name:'Meera P.',group:'O+',city:'New Delhi',km:14.3,availableNow:true,optedIn:true,status:'Awaiting reply · simulated'},
 {name:'Tara S.',group:'A+',city:'New Delhi',km:4.5,availableNow:true,optedIn:true,status:'Awaiting reply · simulated'},
 {name:'Naveen R.',group:'B+',city:'New Delhi',km:7.9,availableNow:true,optedIn:true,status:'Awaiting reply · simulated'},
 {name:'Mira D.',group:'O−',city:'New Delhi',km:8.6,availableNow:true,optedIn:true,status:'Awaiting reply · simulated'},
]
