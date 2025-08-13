
import * as React from 'react';
import { Link } from 'react-router-dom';
import { FaFacebook, FaInstagram, FaLinkedin } from "react-icons/fa";

export default function Footer() {
    return (
        <footer className="text-white py-6 mt-6 shadow-md">
            <div className="max-w-6xl mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-4">
                <div className="flex justify-evenly">
                    <a href="https://facebook.com" target="_blank" rel="noreferrer">
                        <FaFacebook size={20} className="hover:text-blue-400" />    
                    </a>
                    <a href="https://instagram.com" target="_blank" rel="noreferrer">
                        <FaInstagram size={20} className="hover:text-pink-400" />   
                    </a>
                    <a href="https://linkedin.com" target="_blank" rel="noreferrer">
                        <FaLinkedin size={20} className="hover:text-blue-300" />   
                    </a>
                </div>
            </div>

            <div className="mt-4 text-center text-black text-xs">
  Todos los derechos reservados  -  Nicolas Guaquin- Tesis CENT35 [ 2025 ].
</div>
        </footer>
    );
}
