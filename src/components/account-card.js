'use client';

import React from "react";
import { Card, CardHeader, CardTitle, CardContent } from './ui/card';
import { Button } from './ui/button';



export default function AccountCard({ title, balance }) {
    return (
                     <Card className="w-64 bg-gradient-to-br from-white to-gray-500 text-black shadow-md rounded-lg ">
      <CardHeader className="text-center">
        <CardTitle className="font-heading text-3xl">
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent className="text-center font-heading">
        <p className="mb-6 font-medium text-lg">
          Balance: $
              <span className="text-green-500 font-bold">{Number(balance).toFixed(2)}</span>
        </p>
        <Button
          variant="outline"
          className="w-full text-lg text-white cursor-pointer hover:bg-green-700 transition-colors"
          style={{ fontFamily: 'Geist, sans-serif', fontWeight: 600 }}
        >
          Ver detalles
        </Button>
      </CardContent>
    </Card>


    );
}
