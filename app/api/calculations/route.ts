import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getUserFromRequest } from "@/lib/auth";

// GET all calculations with their operations tree
export async function GET() {
  try {
    const calculations = await prisma.calculation.findMany({
      take: 20,
      include: {
        user: {
          select: {
            id: true,
            username: true,
          },
        },
        operations: {
          include: {
            user: {
              select: {
                id: true,
                username: true,
              },
            },
            children: {
              include: {
                user: {
                  select: {
                    id: true,
                    username: true,
                  },
                },
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json(calculations);
  } catch (error) {
    console.error("Error fetching calculations:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// POST create a new calculation (starting number)
export async function POST(request: NextRequest) {
  try {
    const user = getUserFromRequest(request);

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { startNumber } = await request.json();

    if (typeof startNumber !== "number") {
      return NextResponse.json(
        { error: "startNumber must be a number" },
        { status: 400 }
      );
    }

    const calculation = await prisma.calculation.create({
      data: {
        startNumber,
        userId: user.userId,
      },
      include: {
        user: {
          select: {
            id: true,
            username: true,
          },
        },
      },
    });

    return NextResponse.json(calculation);
  } catch (error) {
    console.error("Error creating calculation:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
