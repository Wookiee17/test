import { Card, CardContent, CardHeader, Link, List, ListItem, Typography } from "@mui/material";
import { Report } from "@/types";
import CardActions from "../ui/CardActions";

interface ReportsCardProps {
  data: {
    annual_reports: Report[];
    compliance: Report[];
  };
}

const ReportsCard = ({ data }: ReportsCardProps) => {
  return (
    <Card>
      <CardHeader title="Corporate Reports" />
      <CardContent>
        {data.annual_reports.length > 0 && (
          <>
            <Typography variant="h6" gutterBottom>
              Annual Reports
            </Typography>
            <List>
              {data.annual_reports.map((report, index) => (
                <ListItem key={index}>
                  <Link href={report?.link} target="_blank" rel="noopener noreferrer">
                    {report?.text} ({report?.year})
                  </Link>
                </ListItem>
              ))}
            </List>
          </>
        )}

        {data.compliance.length > 0 && (
          <>
            <Typography variant="h6" gutterBottom sx={{ mt: 2 }}>
              Compliance Reports
            </Typography>
            <List>
              {data.compliance.map((report, index) => (
                <ListItem key={index}>
                  <Link href={report.link} target="_blank" rel="noopener noreferrer">
                    {report?.text} ({report?.year})
                  </Link>
                </ListItem>
              ))}
            </List>
          </>
        )}
      </CardContent>
      <CardActions cardName="Corporate Reports" />
    </Card>
  );
};

export default ReportsCard;
