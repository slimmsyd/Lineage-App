// import { NextResponse } from 'next/server';
// import { db } from '@/app/api/lib/db';
// import { z } from 'zod';

// export const dynamic = 'force-dynamic';



// export async function POST(request: Request) {
//     const body = await request.json();
//     const { email, name, image } = body;


//     try{
//         // Validate if user with email already exists
//         const existingUser = await db.user.findUnique({
//             where: {
//                 email: email
//             }
//         });

//         if (existingUser) {
//             return NextResponse.json({ 
//                 success: false, 
//                 message: 'User with this email already exists' 
//             }, { status: 400 });
//         }

//         // Create new user
//         const newUser = await db.user.create({
//             data: {
//                 email,
//                 name,
//                 image,
//             }
//         });

//         return NextResponse.json({ 
//             success: true, 
//             message: 'User created successfully',
//             user: newUser 
//         });

        

//     } catch (error) {
//         console.error('Error adding user:', error);
//         return NextResponse.json({ success: false, message: 'Failed to add user' }, { status: 500 });
//         }




// }   