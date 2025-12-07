"use client";
import React, { useState, useEffect } from 'react';
import { collection, onSnapshot, query, where } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { PageHeader } from "@/components/page-header";
import { Users, Calendar, Box, Wrench } from "lucide-react";
import type { ServiceAppointment, InventoryItem, Customer } from '@/lib/types';
import { isToday } from 'date-fns';

export default function DashboardPage() {
    const [upcomingAppointments, setUpcomingAppointments] = useState(0);
    const [lowStockItems, setLowStockItems] = useState(0);
    const [totalCustomers, setTotalCustomers] = useState(0);
    const [servicesToday, setServicesToday] = useState(0);

    useEffect(() => {
        const appointmentsQuery = query(collection(db, "appointments"), where("status", "==", "Scheduled"));
        const appointmentsUnsubscribe = onSnapshot(appointmentsQuery, (querySnapshot) => {
            const upcoming: ServiceAppointment[] = [];
            let todayCount = 0;
            querySnapshot.forEach((doc) => {
                const data = doc.data();
                const scheduledAt = data.scheduledAt.toDate();
                if (scheduledAt > new Date()) {
                    upcoming.push({ id: doc.id, ...data, scheduledAt } as ServiceAppointment);
                }
                if (isToday(scheduledAt)) {
                    todayCount++;
                }
            });
            setUpcomingAppointments(upcoming.length);
            setServicesToday(todayCount);
        });
        
        const inventoryQuery = query(collection(db, "inventory"));
        const inventoryUnsubscribe = onSnapshot(inventoryQuery, (querySnapshot) => {
            let lowStockCount = 0;
            querySnapshot.forEach((doc) => {
                const item = doc.data() as InventoryItem;
                if (item.quantity < item.lowStockThreshold) {
                    lowStockCount++;
                }
            });
            setLowStockItems(lowStockCount);
        });

        const customersQuery = query(collection(db, "customers"));
        const customersUnsubscribe = onSnapshot(customersQuery, (querySnapshot) => {
            setTotalCustomers(querySnapshot.size);
        });

        return () => {
            appointmentsUnsubscribe();
            inventoryUnsubscribe();
            customersUnsubscribe();
        };
    }, []);

  return (
    <>
      <PageHeader title="Dashboard" description="A quick overview of your workshop." />
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Upcoming Appointments</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{upcomingAppointments}</div>
            <p className="text-xs text-muted-foreground">Services scheduled for the coming days.</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Low Stock Items</CardTitle>
            <Box className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{lowStockItems}</div>
            <p className="text-xs text-muted-foreground">Items that need reordering soon.</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Customers</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalCustomers}</div>
            <p className="text-xs text-muted-foreground">Total number of registered customers.</p>
          </CardContent>
        </Card>
         <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Services Today</CardTitle>
            <Wrench className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{servicesToday}</div>
            <p className="text-xs text-muted-foreground">Vehicles being serviced today.</p>
          </CardContent>
        </Card>
      </div>
      <div className="mt-8">
        {/* Placeholder for more complex charts or tables */}
        <Card>
            <CardHeader>
                <CardTitle>Recent Activity</CardTitle>
            </CardHeader>
            <CardContent>
                <p className="text-muted-foreground">Activity feed will be shown here.</p>
            </CardContent>
        </Card>
      </div>
    </>
  );
}
