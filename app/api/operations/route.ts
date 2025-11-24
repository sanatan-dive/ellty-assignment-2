import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getUserFromRequest } from "@/lib/auth";

function calculateResult(
  leftOperand: number,
  operation: string,
  rightOperand: number
): number {
  switch (operation) {
    case "add":
      return leftOperand + rightOperand;
    case "subtract":
      return leftOperand - rightOperand;
    case "multiply":
      return leftOperand * rightOperand;
    case "divide":
      if (rightOperand === 0) {
        throw new Error("Division by zero");
      }
      return leftOperand / rightOperand;
    default:
      throw new Error("Invalid operation");
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = getUserFromRequest(request);

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { calculationId, parentId, operationType, rightOperand } =
      await request.json();

    if (!calculationId || !operationType || typeof rightOperand !== "number") {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    const validOperations = ["add", "subtract", "multiply", "divide"];
    if (!validOperations.includes(operationType)) {
      return NextResponse.json(
        { error: "Invalid operation type" },
        { status: 400 }
      );
    }

    // Get the calculation
    const calculation = await prisma.calculation.findUnique({
      where: { id: calculationId },
    });

    if (!calculation) {
      return NextResponse.json(
        { error: "Calculation not found" },
        { status: 404 }
      );
    }

    let leftOperand: number;

    if (parentId) {
      // Operating on a previous operation result
      const parentOperation = await prisma.operation.findUnique({
        where: { id: parentId },
      });

      if (!parentOperation || parentOperation.calculationId !== calculationId) {
        return NextResponse.json(
          { error: "Invalid parent operation" },
          { status: 400 }
        );
      }

      leftOperand = parentOperation.result;
    } else {
      // Operating on the starting number
      leftOperand = calculation.startNumber;
    }

    // Calculate result
    const result = calculateResult(leftOperand, operationType, rightOperand);

    // Create operation
    const operation = await prisma.operation.create({
      data: {
        calculationId,
        parentId: parentId || null,
        userId: user.userId,
        operationType,
        rightOperand,
        result,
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

    return NextResponse.json(operation);
  } catch (error) {
    console.error("Error creating operation:", error);
    if (error instanceof Error && error.message === "Division by zero") {
      return NextResponse.json(
        { error: "Division by zero is not allowed" },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
