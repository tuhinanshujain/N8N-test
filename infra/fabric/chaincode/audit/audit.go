package main

import (
	"encoding/json"
	"fmt"
	"time"

	"github.com/hyperledger/fabric-contract-api-go/contractapi"
)

// AuditContract provides functions for managing audit records
type AuditContract struct {
	contractapi.Contract
}

// AuditRecord represents an immutable audit record on the blockchain
type AuditRecord struct {
	RecordID      string    `json:"recordId"`
	TableName     string    `json:"tableName"`
	DatabaseName  string    `json:"databaseName"`
	DataHash      string    `json:"dataHash"`
	PreviousHash  string    `json:"previousHash"`
	MinIOKey      string    `json:"minioKey"`
	Action        string    `json:"action"`
	UserID        string    `json:"userId"`
	AgencyID      string    `json:"agencyId"`
	Timestamp     time.Time `json:"timestamp"`
	BlockchainTxID string   `json:"blockchainTxId"`
}

// WriteAudit writes a new audit record to the blockchain
func (c *AuditContract) WriteAudit(ctx contractapi.TransactionContextInterface, recordID string, tableName string, databaseName string, dataHash string, previousHash string, minioKey string, action string, userID string, agencyID string, timestamp string) error {
	// Parse timestamp
	ts, err := time.Parse(time.RFC3339, timestamp)
	if err != nil {
		return fmt.Errorf("invalid timestamp format: %v", err)
	}

	// Get transaction ID
	txID := ctx.GetStub().GetTxID()

	// Create audit record
	audit := AuditRecord{
		RecordID:       recordID,
		TableName:      tableName,
		DatabaseName:   databaseName,
		DataHash:       dataHash,
		PreviousHash:   previousHash,
		MinIOKey:       minioKey,
		Action:         action,
		UserID:         userID,
		AgencyID:       agencyID,
		Timestamp:      ts,
		BlockchainTxID: txID,
	}

	// Marshal to JSON
	auditJSON, err := json.Marshal(audit)
	if err != nil {
		return fmt.Errorf("failed to marshal audit record: %v", err)
	}

	// Create composite key: tableName~recordID~timestamp
	compositeKey, err := ctx.GetStub().CreateCompositeKey("audit", []string{tableName, recordID, timestamp})
	if err != nil {
		return fmt.Errorf("failed to create composite key: %v", err)
	}

	// Write to ledger
	err = ctx.GetStub().PutState(compositeKey, auditJSON)
	if err != nil {
		return fmt.Errorf("failed to write audit record: %v", err)
	}

	return nil
}

// QueryAudit retrieves an audit record by composite key
func (c *AuditContract) QueryAudit(ctx contractapi.TransactionContextInterface, tableName string, recordID string, timestamp string) (*AuditRecord, error) {
	compositeKey, err := ctx.GetStub().CreateCompositeKey("audit", []string{tableName, recordID, timestamp})
	if err != nil {
		return nil, fmt.Errorf("failed to create composite key: %v", err)
	}

	auditJSON, err := ctx.GetStub().GetState(compositeKey)
	if err != nil {
		return nil, fmt.Errorf("failed to read audit record: %v", err)
	}

	if auditJSON == nil {
		return nil, fmt.Errorf("audit record not found")
	}

	var audit AuditRecord
	err = json.Unmarshal(auditJSON, &audit)
	if err != nil {
		return nil, fmt.Errorf("failed to unmarshal audit record: %v", err)
	}

	return &audit, nil
}

// QueryAuditHistory retrieves all audit records for a specific table and record ID
func (c *AuditContract) QueryAuditHistory(ctx contractapi.TransactionContextInterface, tableName string, recordID string) ([]*AuditRecord, error) {
	// Query by partial composite key
	resultsIterator, err := ctx.GetStub().GetStateByPartialCompositeKey("audit", []string{tableName, recordID})
	if err != nil {
		return nil, fmt.Errorf("failed to query audit history: %v", err)
	}
	defer resultsIterator.Close()

	var audits []*AuditRecord
	for resultsIterator.HasNext() {
		queryResponse, err := resultsIterator.Next()
		if err != nil {
			return nil, fmt.Errorf("failed to iterate results: %v", err)
		}

		var audit AuditRecord
		err = json.Unmarshal(queryResponse.Value, &audit)
		if err != nil {
			return nil, fmt.Errorf("failed to unmarshal audit record: %v", err)
		}

		audits = append(audits, &audit)
	}

	return audits, nil
}

// VerifyHash verifies if a data hash matches the blockchain record
func (c *AuditContract) VerifyHash(ctx contractapi.TransactionContextInterface, tableName string, recordID string, timestamp string, dataHash string) (bool, error) {
	audit, err := c.QueryAudit(ctx, tableName, recordID, timestamp)
	if err != nil {
		return false, err
	}

	return audit.DataHash == dataHash, nil
}

func main() {
	chaincode, err := contractapi.NewChaincode(&AuditContract{})
	if err != nil {
		fmt.Printf("Error creating audit chaincode: %v\n", err)
		return
	}

	if err := chaincode.Start(); err != nil {
		fmt.Printf("Error starting audit chaincode: %v\n", err)
	}
}
