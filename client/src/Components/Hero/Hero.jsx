import React from 'react';
import { useNavigate } from 'react-router-dom';
import dog from '../Assests/DOOG.png'
import PrimaryButton from '../Shared/PrimaryButton'
import {animate, motion} from "framer-motion";
import { FaPaw, FaHeart, FaMapMarkerAlt } from 'react-icons/fa';


export const fadeUp = (delay) => {
  return {
    hidden: {
      opacity: 0,
      y: 100,
      scale: 0.5,
    },
    animate: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: {
        type: "spring",
        stiffness : 100,
        duration: 0.5,
        delay: delay,
        ease: 'easeInOut',
      },
    },
    exit: {
      opacity: 0,
      y: 50,
      scale: 0.5,
      transition: {
        duration: 0.2,
        delay: delay,
        ease: 'easeInOut',
      },
    },
  };
};

function Hero({HandlePopup}) {
  const navigate = useNavigate();
  
  const handleGetStarted = () => {
    navigate('/Explore');
  };

  return (
    <>
    <div className='relative bg-gradient-to-br from-[#D6C4BA] via-[#E8DDD4] to-[#F2E9E1] min-h-screen overflow-hidden'>
      {/* Floating Elements Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div 
          animate={{ 
            y: [-20, 20, -20],
            rotate: [0, 5, 0]
          }}
          transition={{ 
            duration: 6,
            repeat: Infinity,
            ease: "easeInOut"
          }}
          className="absolute top-20 left-10 text-[#BF9264] opacity-30"
        >
          <FaPaw size={40} />
        </motion.div>
        
        <motion.div 
          animate={{ 
            y: [20, -20, 20],
            rotate: [0, -5, 0]
          }}
          transition={{ 
            duration: 5,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 1
          }}
          className="absolute top-40 right-20 text-[#BF9264] opacity-25"
        >
          <FaHeart size={35} />
        </motion.div>
        
        <motion.div 
          animate={{ 
            y: [-15, 15, -15],
            rotate: [0, 3, 0]
          }}
          transition={{ 
            duration: 7,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 2
          }}
          className="absolute bottom-40 left-20 text-[#BF9264] opacity-20"
        >
          <FaMapMarkerAlt size={30} />
        </motion.div>
        
        <motion.div 
          animate={{ 
            y: [10, -25, 10],
            rotate: [0, -3, 0]
          }}
          transition={{ 
            duration: 8,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 0.5
          }}
          className="absolute top-60 right-40 text-[#BF9264] opacity-30"
        >
          <FaPaw size={25} />
        </motion.div>
      </div>

        <div className="container py-16 sm:py-0 relative z-10">
            <div className='grid grid-cols-1 sm:grid-cols-2 gap-8 place-items-center min-h-[500px] pt-0'>
                <div className='space-y-8 text-center'>
                    {/* Main Heading with Enhanced Styling */}
                    <motion.div
                      variants={fadeUp(0.6)}
                      initial = "hidden"
                      animate = "animate"
                      className="relative"
                    >
                      <h1 className='text-4xl sm:text-5xl lg:text-6xl leading-tight font-bold text-[#3A2E25] mb-4'>
                        Let's Wander Where the{' '}
                        <span className='relative inline-block'>
                          <span className='text-[#BF9264] font-lobster text-5xl sm:text-7xl lg:text-8xl relative z-10'>
                            paws
                          </span>
                          {/* Decorative underline */}
                          <motion.div 
                            initial={{ width: 0 }}
                            animate={{ width: "100%" }}
                            transition={{ delay: 1.2, duration: 0.8 }}
                            className="absolute bottom-0 left-0 h-2 bg-[#BF9264] opacity-30 rounded-full"
                          />
                        </span>
                        {' '}go!!
                      </h1>
                      
                      {/* Floating paw prints around heading */}
                      <motion.div 
                        animate={{ 
                          rotate: [0, 360],
                          scale: [1, 1.1, 1]
                        }}
                        transition={{ 
                          duration: 20,
                          repeat: Infinity,
                          ease: "linear"
                        }}
                        className="absolute -top-5 -right-5 text-[#BF9264] opacity-20"
                      >
                        <FaPaw size={20} />
                      </motion.div>
                    </motion.div>

                   <div className='w-full space-y-6'>
                    {/* Enhanced Description */}
                    <motion.div 
                      variants={fadeUp(0.8)}
                      initial = "hidden"
                      animate = "animate"
                      className="relative"
                    >
                      <p className='text-xl sm:text-2xl font-semibold text-[#3A2E25] leading-relaxed mb-4'>
                        Embark on a <span className="text-[#BF9264] font-bold">pet-friendly journey</span> across Sri Lanka!
                      </p>
                      <p className='text-lg text-[#5A4A3D] leading-relaxed'>
                        Discover the best spots where your <span className="text-[#BF9264] font-semibold">furry companion</span> is always welcome.
                      </p>
                      
                      {/* Decorative line */}
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: "60%" }}
                        transition={{ delay: 1.5, duration: 1 }}
                        className="h-1 bg-gradient-to-r from-[#BF9264] to-transparent rounded-full mt-4 mx-auto"
                      />
                    </motion.div>

                   {/* Enhanced Button with Icon and Better Styling */}
                   <motion.div 
                     variants={fadeUp(1.0)}
                     initial = "hidden"
                     animate = "animate"
                     className="relative"
                   >
                     <motion.button 
                       onClick={handleGetStarted}
                       whileHover={{ 
                         scale: 1.05,
                         boxShadow: "0 20px 40px rgba(63, 46, 37, 0.3)"
                       }}
                       whileTap={{ scale: 0.95 }}
                       className='group relative w-80 h-16 bg-gradient-to-r from-[#3A2E25] to-[#4A3530] text-white font-bold text-xl rounded-full transition-all duration-300 mx-auto block overflow-hidden shadow-xl border-2 border-[#BF9264] border-opacity-20'
                     >
                       {/* Button background effect */}
                       <motion.div 
                         className="absolute inset-0 bg-gradient-to-r from-[#BF9264] to-[#D4A574] opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                         initial={{ x: "-100%" }}
                         whileHover={{ x: "0%" }}
                         transition={{ duration: 0.3 }}
                       />
                       
                       {/* Button content */}
                       <span className="relative z-10 flex items-center justify-center gap-3">
                         <FaPaw className="text-[#BF9264] group-hover:text-white transition-colors duration-300" />
                         Get Started
                         <motion.div
                           animate={{ x: [0, 5, 0] }}
                           transition={{ 
                             duration: 2,
                             repeat: Infinity,
                             ease: "easeInOut"
                           }}
                         >
                           →
                         </motion.div>
                       </span>
                       
                       {/* Shine effect */}
                       <motion.div 
                         className="absolute top-0 left-0 w-full h-full bg-gradient-to-r from-transparent via-white to-transparent opacity-0 group-hover:opacity-20"
                         animate={{ x: ["-100%", "100%"] }}
                         transition={{ 
                           duration: 1.5,
                           repeat: Infinity,
                           repeatDelay: 3
                         }}
                       />
                     </motion.button>
                     
                     {/* Button glow effect */}
                     <motion.div 
                       className="absolute inset-0 bg-[#BF9264] rounded-full opacity-0 blur-xl"
                       animate={{ 
                         opacity: [0, 0.3, 0],
                         scale: [0.8, 1.2, 0.8]
                       }}
                       transition={{ 
                         duration: 3,
                         repeat: Infinity,
                         ease: "easeInOut"
                       }}
                     />
                   </motion.div>
                   </div>
                   
                </div>
                
                {/* Enhanced Image Section */}
                <div className='relative z-30 order-1 sm:order-2'>
                  {/* Image glow effect */}
                  <motion.div 
                    className="absolute inset-0 bg-[#BF9264] rounded-full opacity-20 blur-3xl"
                    animate={{ 
                      scale: [1, 1.1, 1],
                      opacity: [0.2, 0.3, 0.2]
                    }}
                    transition={{ 
                      duration: 4,
                      repeat: Infinity,
                      ease: "easeInOut"
                    }}
                  />
                  
                  <motion.img 
                    src={dog} 
                    alt='Cute dog ready for adventure' 
                    variants={fadeUp(0.8)}
                    initial = "hidden"
                    animate = "animate"
                    whileHover={{ 
                      scale: 1.05,
                      rotate: [0, 1, -1, 0]
                    }}
                    transition={{ 
                      duration: 0.3
                    }}
                    className='w-full sm:scale-150 sm:translate-y-16 sm:translate-x-14 relative z-10 filter drop-shadow-2xl'
                  />
                  
                  {/* Floating elements around the image */}
                  <motion.div 
                    animate={{ 
                      y: [-10, 10, -10],
                      rotate: [0, 5, 0]
                    }}
                    transition={{ 
                      duration: 3,
                      repeat: Infinity,
                      ease: "easeInOut"
                    }}
                    className="absolute top-10 right-10 text-[#BF9264] opacity-60"
                  >
                    <FaHeart size={25} />
                  </motion.div>
                  
                  <motion.div 
                    animate={{ 
                      y: [15, -15, 15],
                      rotate: [0, -10, 0]
                    }}
                    transition={{ 
                      duration: 4,
                      repeat: Infinity,
                      ease: "easeInOut",
                      delay: 1
                    }}
                    className="absolute bottom-20 left-5 text-[#BF9264] opacity-50"
                  >
                    <FaPaw size={30} />
                  </motion.div>
                </div> 

            </div>
        </div>

    </div>
    </>
  )
}

export default Hero
