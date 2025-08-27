import React from 'react'
import map from '../Assests/travel.png'
import album from '../Assests/Album.png'
import bucketlist from '../Assests/bucket-list.png'
import chatbot from '../Assests/fix.png'
import { Link } from 'react-router-dom';


import { delay } from 'framer-motion'


const ServicesData = [
    {
        id:1,
        title : "Find Best pet-friendly places",
        icon : map,
        desc : "Discover pet-friendly hotels, parks, and restaurants near you. Make every trip paw-some with places your furry friends will love.",
        delay: 0.3
    },
    {
        id:2,
        title: "Memory Album",
        desc:"Capture and cherish your pet’s precious moments by uploading photos, videos, and voice recordings. Turn them into a personalized journal to relive the memories anytime.",
        icon: album,
        delay:0.5,
    },
    {
        id:3,
        title: "Bucket-List",
        desc:"Plan unforgettable adventures with your pet by creating a custom bucket list. Add favorite destinations, mark them as visited, and watch your journey unfold—one paw print at a time.",
        icon: bucketlist,
        delay:0.8,
    },
   

    


]
function Services() {
  return (
    <>
    <section className='bg-[#F5ECE0] font-bold py-8'>
        <div className="container py-14">
            <h1 className='text-4xl  pb-10 text-center'>Your Pet’s Perfect Travel Companion Starts Here </h1>
        </div>
        <div className='grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 ' >
            {
                ServicesData.map((data) => (
                    <updateFollower>
                        <div className='flex flex-col items-center justify-center p-5 max-w-[300px] mx-auto shadow bg-[#BDB395] rounded-2xl transform transition-transform duration-300 hover:scale-105'>
                            <img src={data.icon} alt='' className='w-[100px] mb-4'></img>
                            <div className='text-center space-y-2'>
                                <h1 className='text-2xl '>{data.title}</h1>
                                <p className='text-center text-sm text-black/75'>{data.desc}</p>
                            </div>
                        </div>
                    </updateFollower>
                ))
            }
        </div>

    </section>
    </>
  )
}

export default Services
