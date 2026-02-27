import React from "react";
import { Card, CardBody } from "./Card";
import { Button } from "./Button";

export function EmptyState({
  title,
  description,
  actionText,
  onAction,
}: {
  title: string;
  description?: string;
  actionText?: string;
  onAction?: () => void;
}) {
  return (
    <Card className="bg-black/30">
      <CardBody>
        <div className="text-xl font-extrabold">{title}</div>
        {description ? <div className="mt-2 text-base text-znema-yellow-soft/70">{description}</div> : null}
        {actionText && onAction ? (
          <div className="mt-5">
            <Button variant="primary" onClick={onAction}>
              {actionText}
            </Button>
          </div>
        ) : null}
      </CardBody>
    </Card>
  );
}
